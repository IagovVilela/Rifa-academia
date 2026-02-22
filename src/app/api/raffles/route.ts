import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET /api/raffles — List all active raffles (public)
export async function GET() {
    try {
        const raffles = await prisma.raffle.findMany({
            where: { status: { in: ["ACTIVE", "PAUSED"] } },
            include: {
                owner: { select: { name: true } },
                _count: {
                    select: { numbers: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        // Get sold/reserved counts for each raffle
        const rafflesWithCounts = await Promise.all(
            raffles.map(async (raffle) => {
                const soldCount = await prisma.raffleNumber.count({
                    where: { raffleId: raffle.id, status: "SOLD" },
                });
                const reservedCount = await prisma.raffleNumber.count({
                    where: { raffleId: raffle.id, status: "RESERVED" },
                });
                return {
                    id: raffle.id,
                    title: raffle.title,
                    description: raffle.description,
                    slug: raffle.slug,
                    pricePerNumber: raffle.pricePerNumber,
                    totalNumbers: raffle.totalNumbers,
                    status: raffle.status,
                    images: JSON.parse(raffle.images),
                    ownerName: raffle.owner.name,
                    soldCount,
                    reservedCount,
                    createdAt: raffle.createdAt,
                };
            })
        );

        return NextResponse.json({ raffles: rafflesWithCounts });
    } catch (error) {
        console.error("List raffles error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

// POST /api/raffles — Create a raffle (SELLER only)
export async function POST(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "SELLER") {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const body = await request.json();
        const { title, description, pricePerNumber, totalNumbers, images } = body;

        if (!title || !description || !pricePerNumber || !totalNumbers) {
            return NextResponse.json(
                { error: "Campos obrigatórios: title, description, pricePerNumber, totalNumbers" },
                { status: 400 }
            );
        }

        // Generate slug
        const baseSlug = title
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, "");
        const slug = `${baseSlug}-${Date.now().toString(36)}`;

        const raffle = await prisma.raffle.create({
            data: {
                title,
                description,
                slug,
                pricePerNumber: parseFloat(pricePerNumber),
                totalNumbers: parseInt(totalNumbers),
                status: "DRAFT",
                images: JSON.stringify(images || []),
                ownerId: user.userId,
            },
        });

        // Create numbers in bulk
        const numbersData = Array.from({ length: parseInt(totalNumbers) }, (_, i) => ({
            number: i + 1,
            raffleId: raffle.id,
            status: "AVAILABLE",
        }));

        await prisma.raffleNumber.createMany({ data: numbersData });

        return NextResponse.json({ raffle: { ...raffle, images: JSON.parse(raffle.images) } }, { status: 201 });
    } catch (error) {
        console.error("Create raffle error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

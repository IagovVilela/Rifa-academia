import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/raffles/[id] — Get raffle by ID or slug
export async function GET(_request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        const raffle = await prisma.raffle.findFirst({
            where: {
                OR: [{ id }, { slug: id }],
            },
            include: {
                owner: { select: { name: true } },
            },
        });

        if (!raffle) {
            return NextResponse.json({ error: "Rifa não encontrada" }, { status: 404 });
        }

        const soldCount = await prisma.raffleNumber.count({
            where: { raffleId: raffle.id, status: "SOLD" },
        });
        const reservedCount = await prisma.raffleNumber.count({
            where: { raffleId: raffle.id, status: "RESERVED" },
        });

        return NextResponse.json({
            raffle: {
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
                drawnNumber: raffle.drawnNumber,
                createdAt: raffle.createdAt,
                startsAt: raffle.createdAt,
                endsAt: raffle.updatedAt,
            },
        });
    } catch (error) {
        console.error("Get raffle error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

// PUT /api/raffles/[id] — Update raffle (owner only)
export async function PUT(request: Request, { params }: RouteParams) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const { id } = await params;
        const raffle = await prisma.raffle.findUnique({ where: { id } });
        if (!raffle || raffle.ownerId !== user.userId) {
            return NextResponse.json({ error: "Rifa não encontrada ou sem permissão" }, { status: 404 });
        }

        const body = await request.json();
        const { title, description, pricePerNumber, status, images } = body;

        const updated = await prisma.raffle.update({
            where: { id },
            data: {
                ...(title && { title }),
                ...(description && { description }),
                ...(pricePerNumber && { pricePerNumber: parseFloat(pricePerNumber) }),
                ...(status && { status }),
                ...(images && { images: JSON.stringify(images) }),
            },
        });

        return NextResponse.json({
            raffle: { ...updated, images: JSON.parse(updated.images) },
        });
    } catch (error) {
        console.error("Update raffle error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

// DELETE /api/raffles/[id] — Delete raffle (owner only)
export async function DELETE(_request: Request, { params }: RouteParams) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const { id } = await params;
        const raffle = await prisma.raffle.findUnique({ where: { id } });
        if (!raffle || raffle.ownerId !== user.userId) {
            return NextResponse.json({ error: "Rifa não encontrada ou sem permissão" }, { status: 404 });
        }

        await prisma.raffle.delete({ where: { id } });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Delete raffle error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

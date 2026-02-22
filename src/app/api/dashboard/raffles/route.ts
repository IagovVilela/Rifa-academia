import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET /api/dashboard/raffles — Get seller's raffles with metrics
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "SELLER") {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const raffles = await prisma.raffle.findMany({
            where: { ownerId: user.userId },
            orderBy: { createdAt: "desc" },
        });

        const rafflesWithMetrics = await Promise.all(
            raffles.map(async (raffle) => {
                const soldCount = await prisma.raffleNumber.count({
                    where: { raffleId: raffle.id, status: "SOLD" },
                });
                const reservedCount = await prisma.raffleNumber.count({
                    where: { raffleId: raffle.id, status: "RESERVED" },
                });
                const revenue = await prisma.order.aggregate({
                    where: { raffleId: raffle.id, status: "PAID" },
                    _sum: { totalAmount: true },
                });

                return {
                    id: raffle.id,
                    title: raffle.title,
                    slug: raffle.slug,
                    pricePerNumber: raffle.pricePerNumber,
                    totalNumbers: raffle.totalNumbers,
                    status: raffle.status,
                    images: JSON.parse(raffle.images),
                    soldCount,
                    reservedCount,
                    revenue: revenue._sum.totalAmount || 0,
                    drawnNumber: raffle.drawnNumber,
                    createdAt: raffle.createdAt,
                };
            })
        );

        return NextResponse.json({ raffles: rafflesWithMetrics });
    } catch (error) {
        console.error("Dashboard raffles error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

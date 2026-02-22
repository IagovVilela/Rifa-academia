import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET /api/dashboard/orders — Orders for seller's raffles
export async function GET(request: Request) {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "SELLER") {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get("status");
        const raffleId = searchParams.get("raffleId");

        const raffles = await prisma.raffle.findMany({
            where: { ownerId: user.userId },
            select: { id: true },
        });
        const raffleIds = raffles.map((r) => r.id);

        const orders = await prisma.order.findMany({
            where: {
                raffleId: { in: raffleIds },
                ...(status && { status }),
                ...(raffleId && { raffleId }),
            },
            include: {
                raffle: { select: { title: true, slug: true } },
                numbers: { select: { number: true } },
            },
            orderBy: { createdAt: "desc" },
            take: 100,
        });

        return NextResponse.json({
            orders: orders.map((o) => ({
                id: o.id,
                buyerName: o.buyerName,
                buyerPhone: o.buyerPhone,
                totalAmount: o.totalAmount,
                status: o.status,
                raffleTitle: o.raffle.title,
                raffleSlug: o.raffle.slug,
                numbers: o.numbers.map((n) => n.number),
                createdAt: o.createdAt,
            })),
        });
    } catch (error) {
        console.error("Dashboard orders error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

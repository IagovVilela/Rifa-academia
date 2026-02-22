import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET /api/dashboard/stats — Seller dashboard metrics
export async function GET() {
    try {
        const user = await getCurrentUser();
        if (!user || user.role !== "SELLER") {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const raffles = await prisma.raffle.findMany({
            where: { ownerId: user.userId },
        });

        const raffleIds = raffles.map((r) => r.id);

        const totalRevenue = await prisma.order.aggregate({
            where: { raffleId: { in: raffleIds }, status: "PAID" },
            _sum: { totalAmount: true },
        });

        const totalSold = await prisma.raffleNumber.count({
            where: { raffleId: { in: raffleIds }, status: "SOLD" },
        });

        const totalAvailable = await prisma.raffleNumber.count({
            where: { raffleId: { in: raffleIds }, status: "AVAILABLE" },
        });

        const pendingOrders = await prisma.order.count({
            where: { raffleId: { in: raffleIds }, status: "PENDING" },
        });

        const activeRaffles = raffles.filter((r) => r.status === "ACTIVE").length;

        return NextResponse.json({
            stats: {
                totalRevenue: totalRevenue._sum.totalAmount || 0,
                totalSold,
                totalAvailable,
                pendingOrders,
                totalRaffles: raffles.length,
                activeRaffles,
            },
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

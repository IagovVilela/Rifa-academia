import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET /api/admin/stats — platform-wide statistics
export async function GET() {
    try {
        await requireAdmin();
    } catch {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const [
        totalUsers,
        totalSellers,
        totalBuyers,
        totalRaffles,
        activeRaffles,
        totalOrders,
        paidOrders,
    ] = await Promise.all([
        prisma.user.count(),
        prisma.user.count({ where: { role: "SELLER" } }),
        prisma.user.count({ where: { role: "BUYER" } }),
        prisma.raffle.count(),
        prisma.raffle.count({ where: { status: "ACTIVE" } }),
        prisma.order.count(),
        prisma.order.findMany({
            where: { status: "PAID" },
            select: { totalAmount: true, platformFee: true },
        }),
    ]);

    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalCommission = paidOrders.reduce((sum, o) => sum + o.platformFee, 0);

    // Revenue by day (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentOrders = await prisma.order.findMany({
        where: {
            status: "PAID",
            createdAt: { gte: thirtyDaysAgo },
        },
        select: { totalAmount: true, platformFee: true, createdAt: true },
        orderBy: { createdAt: "asc" },
    });

    // Group by day
    const revenueByDay: Record<string, { revenue: number; commission: number }> = {};
    for (let i = 0; i < 30; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        const key = d.toISOString().split("T")[0];
        revenueByDay[key] = { revenue: 0, commission: 0 };
    }
    recentOrders.forEach((o) => {
        const key = o.createdAt.toISOString().split("T")[0];
        if (revenueByDay[key]) {
            revenueByDay[key].revenue += o.totalAmount;
            revenueByDay[key].commission += o.platformFee;
        }
    });

    const revenueChart = Object.entries(revenueByDay).map(([date, data]) => ({
        date,
        revenue: Math.round(data.revenue * 100) / 100,
        commission: Math.round(data.commission * 100) / 100,
    }));

    // Top sellers
    const topSellers = await prisma.user.findMany({
        where: { role: "SELLER" },
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
            raffles: {
                select: {
                    id: true,
                    orders: {
                        where: { status: "PAID" },
                        select: { totalAmount: true, platformFee: true },
                    },
                },
            },
        },
    });

    const sellersWithRevenue = topSellers
        .map((s) => {
            const revenue = s.raffles.reduce(
                (sum, r) => sum + r.orders.reduce((os, o) => os + o.totalAmount, 0),
                0
            );
            const commission = s.raffles.reduce(
                (sum, r) => sum + r.orders.reduce((os, o) => os + o.platformFee, 0),
                0
            );
            return {
                id: s.id,
                name: s.name,
                email: s.email,
                status: s.status,
                raffleCount: s.raffles.length,
                revenue: Math.round(revenue * 100) / 100,
                commission: Math.round(commission * 100) / 100,
            };
        })
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10);

    return NextResponse.json({
        totalUsers,
        totalSellers,
        totalBuyers,
        totalRaffles,
        activeRaffles,
        totalOrders,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalCommission: Math.round(totalCommission * 100) / 100,
        revenueChart,
        topSellers: sellersWithRevenue,
    });
}

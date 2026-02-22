import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET /api/dashboard/analytics — seller analytics data
export async function GET(request: Request) {
    const user = await getCurrentUser();
    if (!user || user.role !== "SELLER") {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = parseInt(searchParams.get("period") || "30");
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - period);

    // All seller's raffles
    const raffles = await prisma.raffle.findMany({
        where: { ownerId: user.userId },
        select: {
            id: true,
            title: true,
            slug: true,
            totalNumbers: true,
            pricePerNumber: true,
            status: true,
            commissionRate: true,
            numbers: {
                select: { status: true },
            },
            orders: {
                where: { status: "PAID" },
                select: { totalAmount: true, platformFee: true, createdAt: true },
            },
        },
    });

    // Revenue by day
    const revenueByDay: Record<string, { revenue: number; orders: number }> = {};
    for (let i = 0; i < period; i++) {
        const d = new Date();
        d.setDate(d.getDate() - (period - 1 - i));
        const key = d.toISOString().split("T")[0];
        revenueByDay[key] = { revenue: 0, orders: 0 };
    }

    let totalRevenue = 0;
    let totalCommission = 0;
    let totalOrders = 0;
    let totalSold = 0;
    let totalAvailable = 0;
    let totalReserved = 0;

    const raffleStats = raffles.map((r) => {
        const sold = r.numbers.filter((n) => n.status === "SOLD").length;
        const available = r.numbers.filter((n) => n.status === "AVAILABLE").length;
        const reserved = r.numbers.filter((n) => n.status === "RESERVED").length;
        const revenue = r.orders.reduce((s, o) => s + o.totalAmount, 0);
        const commission = r.orders.reduce((s, o) => s + o.platformFee, 0);

        totalSold += sold;
        totalAvailable += available;
        totalReserved += reserved;
        totalRevenue += revenue;
        totalCommission += commission;
        totalOrders += r.orders.length;
        console.log(`[DEBUG_ANALYTICS] Raffle: ${r.title}, Orders: ${r.orders.length}`);

        r.orders.forEach((o) => {
            const key = o.createdAt.toISOString().split("T")[0];
            if (revenueByDay[key]) {
                revenueByDay[key].revenue += o.totalAmount;
                revenueByDay[key].orders += 1;
            }
        });

        return {
            id: r.id,
            title: r.title,
            slug: r.slug,
            status: r.status,
            totalNumbers: r.totalNumbers,
            sold,
            available,
            reserved,
            revenue: Math.round(revenue * 100) / 100,
            commission: Math.round(commission * 100) / 100,
            netRevenue: Math.round((revenue - commission) * 100) / 100,
        };
    });

    const revenueChart = Object.entries(revenueByDay).map(([date, data]) => ({
        date,
        revenue: Math.round(data.revenue * 100) / 100,
        orders: data.orders,
    }));

    return NextResponse.json({
        period,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalCommission: Math.round(totalCommission * 100) / 100,
        netRevenue: Math.round((totalRevenue - totalCommission) * 100) / 100,
        totalOrders,
        totalSold,
        totalAvailable,
        totalReserved,
        raffleStats,
        revenueChart,
        numberDistribution: [
            { name: "Vendidos", value: totalSold, color: "#10b981" },
            { name: "Disponíveis", value: totalAvailable, color: "#6366f1" },
            { name: "Reservados", value: totalReserved, color: "#f59e0b" },
        ],
    });
}

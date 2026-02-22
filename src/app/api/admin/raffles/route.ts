import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// GET /api/admin/raffles — list all raffles with owner info
export async function GET(request: Request) {
    try {
        await requireAdmin();
    } catch {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const ownerId = searchParams.get("ownerId");

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (ownerId) where.ownerId = ownerId;

    const raffles = await prisma.raffle.findMany({
        where,
        include: {
            owner: { select: { id: true, name: true, email: true } },
            _count: { select: { numbers: { where: { status: "SOLD" } }, orders: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    const result = raffles.map((r) => ({
        id: r.id,
        title: r.title,
        slug: r.slug,
        status: r.status,
        totalNumbers: r.totalNumbers,
        soldCount: r._count.numbers,
        orderCount: r._count.orders,
        pricePerNumber: r.pricePerNumber,
        commissionRate: r.commissionRate,
        revenue: r._count.numbers * r.pricePerNumber,
        commission: (r._count.numbers * r.pricePerNumber * r.commissionRate) / 100,
        owner: r.owner,
        createdAt: r.createdAt,
    }));

    return NextResponse.json({ raffles: result });
}

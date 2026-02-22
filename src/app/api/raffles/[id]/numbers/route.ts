import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// GET /api/raffles/[id]/numbers — Get all number statuses for a raffle
export async function GET(_request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;

        // Find raffle by id or slug
        const raffle = await prisma.raffle.findFirst({
            where: { OR: [{ id }, { slug: id }] },
        });

        if (!raffle) {
            return NextResponse.json({ error: "Rifa não encontrada" }, { status: 404 });
        }

        // Clear expired reservations first
        await prisma.raffleNumber.updateMany({
            where: {
                raffleId: raffle.id,
                status: "RESERVED",
                reservedUntil: { lt: new Date() },
            },
            data: {
                status: "AVAILABLE",
                reservedUntil: null,
                buyerId: null,
                orderId: null,
            },
        });

        // Fetch all numbers
        const numbers = await prisma.raffleNumber.findMany({
            where: { raffleId: raffle.id },
            select: { number: true, status: true },
            orderBy: { number: "asc" },
        });

        return NextResponse.json({ numbers });
    } catch (error) {
        console.error("Get numbers error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/raffles/[id]/draw — Random draw from sold numbers (owner only)
export async function POST(_request: Request, { params }: RouteParams) {
    try {
        const user = await getCurrentUser();
        if (!user) {
            return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
        }

        const { id } = await params;
        const raffle = await prisma.raffle.findUnique({ where: { id } });

        if (!raffle || raffle.ownerId !== user.userId) {
            return NextResponse.json(
                { error: "Rifa não encontrada ou sem permissão" },
                { status: 404 }
            );
        }

        if (raffle.drawnNumber) {
            return NextResponse.json(
                { error: "Sorteio já realizado", drawnNumber: raffle.drawnNumber },
                { status: 400 }
            );
        }

        // Get sold numbers
        const soldNumbers = await prisma.raffleNumber.findMany({
            where: { raffleId: raffle.id, status: "SOLD" },
            select: { number: true },
        });

        if (soldNumbers.length === 0) {
            return NextResponse.json(
                { error: "Nenhum número vendido para sortear" },
                { status: 400 }
            );
        }

        // Random draw
        const randomIndex = Math.floor(Math.random() * soldNumbers.length);
        const drawnNumber = soldNumbers[randomIndex].number;

        // Update raffle
        await prisma.raffle.update({
            where: { id },
            data: { drawnNumber, status: "DRAWN" },
        });

        return NextResponse.json({
            drawnNumber,
            totalSold: soldNumbers.length,
        });
    } catch (error) {
        console.error("Draw error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

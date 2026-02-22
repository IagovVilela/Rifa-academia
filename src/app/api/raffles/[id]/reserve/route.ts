import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/raffles/[id]/reserve — Reserve selected numbers (5-min TTL)
export async function POST(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { numbers, buyerName, buyerPhone } = body;

        if (!numbers || !Array.isArray(numbers) || numbers.length === 0) {
            return NextResponse.json(
                { error: "Selecione pelo menos um número" },
                { status: 400 }
            );
        }

        if (!buyerName?.trim() || !buyerPhone?.trim()) {
            return NextResponse.json(
                { error: "Nome e telefone são obrigatórios" },
                { status: 400 }
            );
        }

        // Find raffle
        const raffle = await prisma.raffle.findFirst({
            where: { OR: [{ id }, { slug: id }] },
        });

        if (!raffle || raffle.status !== "ACTIVE") {
            return NextResponse.json(
                { error: "Rifa não encontrada ou não está ativa" },
                { status: 404 }
            );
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

        // Check availability of all requested numbers in a transaction
        const result = await prisma.$transaction(async (tx) => {
            const availableNumbers = await tx.raffleNumber.findMany({
                where: {
                    raffleId: raffle.id,
                    number: { in: numbers },
                    status: "AVAILABLE",
                },
            });

            if (availableNumbers.length !== numbers.length) {
                const availableSet = new Set(availableNumbers.map((n) => n.number));
                const unavailable = numbers.filter((n: number) => !availableSet.has(n));
                throw new Error(
                    `Números indisponíveis: ${unavailable.join(", ")}`
                );
            }

            const totalAmount = numbers.length * raffle.pricePerNumber;
            const platformFee = (totalAmount * raffle.commissionRate) / 100;

            // Create order
            const order = await tx.order.create({
                data: {
                    raffleId: raffle.id,
                    buyerName: buyerName.trim(),
                    buyerPhone: buyerPhone.trim(),
                    totalAmount,
                    platformFee,
                    status: "PENDING",
                },
            });

            // Reserve numbers with 5-minute TTL
            const reservedUntil = new Date(Date.now() + 5 * 60 * 1000);

            await tx.raffleNumber.updateMany({
                where: {
                    raffleId: raffle.id,
                    number: { in: numbers },
                    status: "AVAILABLE",
                },
                data: {
                    status: "RESERVED",
                    reservedUntil,
                    orderId: order.id,
                },
            });

            return order;
        });

        return NextResponse.json({
            order: {
                id: result.id,
                numbers,
                totalAmount: result.totalAmount,
                status: result.status,
                expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            },
        });
    } catch (error) {
        if (error instanceof Error && error.message.startsWith("Números indisponíveis")) {
            return NextResponse.json({ error: error.message }, { status: 409 });
        }
        console.error("Reserve error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

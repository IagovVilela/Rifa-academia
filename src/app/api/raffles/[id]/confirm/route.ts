import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteParams {
    params: Promise<{ id: string }>;
}

// POST /api/raffles/[id]/confirm — Confirm payment for an order
export async function POST(request: Request, { params }: RouteParams) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { orderId } = body;

        if (!orderId) {
            return NextResponse.json(
                { error: "orderId é obrigatório" },
                { status: 400 }
            );
        }

        // Find raffle
        const raffle = await prisma.raffle.findFirst({
            where: { OR: [{ id }, { slug: id }] },
        });

        if (!raffle) {
            return NextResponse.json({ error: "Rifa não encontrada" }, { status: 404 });
        }

        const result = await prisma.$transaction(async (tx) => {
            const order = await tx.order.findFirst({
                where: { id: orderId, raffleId: raffle.id },
            });

            if (!order) {
                throw new Error("Pedido não encontrado");
            }

            if (order.status !== "PENDING") {
                throw new Error("Pedido já foi processado");
            }

            // Update order to PAID
            await tx.order.update({
                where: { id: orderId },
                data: { status: "PAID", paymentMethod: "manual" },
            });

            // Mark numbers as SOLD
            await tx.raffleNumber.updateMany({
                where: { orderId, raffleId: raffle.id },
                data: {
                    status: "SOLD",
                    reservedUntil: null,
                },
            });

            return order;
        });

        return NextResponse.json({
            success: true,
            order: { id: result.id, status: "PAID" },
        });
    } catch (error) {
        if (error instanceof Error) {
            return NextResponse.json({ error: error.message }, { status: 400 });
        }
        console.error("Confirm error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

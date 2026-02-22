import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    // Find raffle by id or slug
    const raffle = await prisma.raffle.findFirst({
        where: {
            OR: [{ id }, { slug: id }],
        },
    });

    if (!raffle) {
        return new Response("Rifa não encontrada", { status: 404 });
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
        async start(controller) {
            const sendEvent = (data: unknown) => {
                controller.enqueue(
                    encoder.encode(`data: ${JSON.stringify(data)}\n\n`)
                );
            };

            const fetchAndSend = async () => {
                try {
                    // Clear expired reservations
                    const now = new Date();
                    await prisma.raffleNumber.updateMany({
                        where: {
                            raffleId: raffle.id,
                            status: "RESERVED",
                            reservedUntil: { lt: now },
                        },
                        data: { status: "AVAILABLE", buyerId: null, orderId: null },
                    });

                    // Get all numbers
                    const numbers = await prisma.raffleNumber.findMany({
                        where: { raffleId: raffle.id },
                        select: { number: true, status: true },
                        orderBy: { number: "asc" },
                    });

                    sendEvent({
                        type: "numbers",
                        numbers: numbers.map((n) => ({
                            number: n.number,
                            status: n.status,
                        })),
                        timestamp: Date.now(),
                    });
                } catch (err) {
                    console.error("SSE fetch error:", err);
                }
            };

            // Send initial data
            await fetchAndSend();

            // Set up interval (every 2 seconds)
            const interval = setInterval(fetchAndSend, 2000);

            // Handle client disconnect
            request.signal.addEventListener("abort", () => {
                clearInterval(interval);
                try {
                    controller.close();
                } catch {
                    // already closed
                }
            });
        },
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
        },
    });
}

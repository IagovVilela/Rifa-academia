import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import * as XLSX from "xlsx";

// GET /api/dashboard/export — export seller data as Excel
export async function GET(request: Request) {
    const user = await getCurrentUser();
    if (!user || (user.role !== "SELLER" && user.role !== "ADMIN")) {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") || "orders"; // orders | numbers | summary

    const isAdmin = user.role === "ADMIN";

    // Build query filter
    const raffleFilter = isAdmin ? {} : { ownerId: user.userId };

    const wb = XLSX.utils.book_new();

    if (type === "orders" || type === "all") {
        const orders = await prisma.order.findMany({
            where: {
                raffle: raffleFilter,
                status: "PAID",
            },
            include: {
                raffle: { select: { title: true, slug: true, commissionRate: true } },
            },
            orderBy: { createdAt: "desc" },
        });

        const ordersData = orders.map((o) => ({
            "ID Pedido": o.id,
            Rifa: o.raffle.title,
            Comprador: o.buyerName,
            Telefone: o.buyerPhone,
            "Valor Total": o.totalAmount,
            "Taxa Plataforma": o.platformFee,
            "Valor Líquido": o.totalAmount - o.platformFee,
            Status: o.status,
            Data: o.createdAt.toISOString().split("T")[0],
        }));

        const ws = XLSX.utils.json_to_sheet(ordersData);
        XLSX.utils.book_append_sheet(wb, ws, "Pedidos");
    }

    if (type === "numbers" || type === "all") {
        const numbers = await prisma.raffleNumber.findMany({
            where: {
                raffle: raffleFilter,
                status: "SOLD",
            },
            include: {
                raffle: { select: { title: true } },
                buyer: { select: { name: true, email: true } },
            },
        });

        const numbersData = numbers.map((n) => ({
            Rifa: n.raffle.title,
            Número: n.number,
            Status: n.status,
            Comprador: n.buyer?.name || "—",
            Email: n.buyer?.email || "—",
        }));

        const ws = XLSX.utils.json_to_sheet(numbersData);
        XLSX.utils.book_append_sheet(wb, ws, "Números Vendidos");
    }

    if (type === "summary" || type === "all") {
        const raffles = await prisma.raffle.findMany({
            where: raffleFilter,
            include: {
                _count: { select: { numbers: { where: { status: "SOLD" } }, orders: { where: { status: "PAID" } } } },
                owner: { select: { name: true } },
            },
        });

        const summaryData = raffles.map((r) => ({
            Rifa: r.title,
            Vendedor: r.owner.name,
            Status: r.status,
            "Total Números": r.totalNumbers,
            Vendidos: r._count.numbers,
            Pedidos: r._count.orders,
            "Preço/Número": r.pricePerNumber,
            "Receita Estimada": r._count.numbers * r.pricePerNumber,
            "Comissão (%)": r.commissionRate,
            "Comissão (R$)": (r._count.numbers * r.pricePerNumber * r.commissionRate) / 100,
        }));

        const ws = XLSX.utils.json_to_sheet(summaryData);
        XLSX.utils.book_append_sheet(wb, ws, "Resumo");
    }

    // Admin-only: users sheet
    if (isAdmin && type === "all") {
        const users = await prisma.user.findMany({
            select: {
                name: true,
                email: true,
                role: true,
                status: true,
                createdAt: true,
                _count: { select: { raffles: true, orders: true } },
            },
        });

        const usersData = users.map((u) => ({
            Nome: u.name,
            Email: u.email,
            Tipo: u.role,
            Status: u.status,
            Rifas: u._count.raffles,
            Pedidos: u._count.orders,
            "Data Cadastro": u.createdAt.toISOString().split("T")[0],
        }));

        const ws = XLSX.utils.json_to_sheet(usersData);
        XLSX.utils.book_append_sheet(wb, ws, "Usuários");
    }

    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" });

    return new Response(buffer, {
        headers: {
            "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "Content-Disposition": `attachment; filename="rifapro-export-${new Date().toISOString().split("T")[0]}.xlsx"`,
        },
    });
}

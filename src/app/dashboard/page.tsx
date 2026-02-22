"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    DollarSign,
    ShoppingCart,
    Ticket,
    TrendingUp,
    Plus,
    ArrowRight,
    Loader2,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Stats {
    totalRevenue: number;
    totalSold: number;
    totalAvailable: number;
    pendingOrders: number;
    totalRaffles: number;
    activeRaffles: number;
}

interface Order {
    id: string;
    buyerName: string;
    buyerPhone: string;
    totalAmount: number;
    status: string;
    raffleTitle: string;
    numbers: number[];
    createdAt: string;
}

const statCards = [
    { key: "totalRevenue", label: "Receita Total", icon: DollarSign, color: "text-emerald-400", bg: "bg-emerald-500/15", format: "currency" },
    { key: "totalSold", label: "Números Vendidos", icon: TrendingUp, color: "text-primary", bg: "bg-primary/15", format: "number" },
    { key: "pendingOrders", label: "Pedidos Pendentes", icon: ShoppingCart, color: "text-amber-400", bg: "bg-amber-500/15", format: "number" },
    { key: "activeRaffles", label: "Rifas Ativas", icon: Ticket, color: "text-purple-400", bg: "bg-purple-500/15", format: "number" },
] as const;

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [statsRes, ordersRes] = await Promise.all([
                    fetch("/api/dashboard/stats"),
                    fetch("/api/dashboard/orders"),
                ]);
                const statsData = await statsRes.json();
                const ordersData = await ordersRes.json();
                setStats(statsData.stats);
                setOrders(ordersData.orders || []);
            } catch (error) {
                console.error("Dashboard error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Dashboard
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Visão geral das suas rifas
                    </p>
                </div>
                <Link
                    href="/dashboard/raffles/new"
                    className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-sm"
                >
                    <Plus className="w-4 h-4" />
                    Nova Rifa
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((card) => {
                    const Icon = card.icon;
                    const value = stats?.[card.key] ?? 0;
                    return (
                        <div
                            key={card.key}
                            className="glass-card p-5 space-y-3"
                        >
                            <div className="flex items-center justify-between">
                                <span className="text-sm text-foreground/50">
                                    {card.label}
                                </span>
                                <div className={`w-9 h-9 rounded-xl ${card.bg} flex items-center justify-center`}>
                                    <Icon className={`w-4 h-4 ${card.color}`} />
                                </div>
                            </div>
                            <p className="text-2xl font-bold font-[family-name:var(--font-mono)]">
                                {card.format === "currency"
                                    ? formatCurrency(value)
                                    : value}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Recent Orders */}
            <div className="glass-card overflow-hidden">
                <div className="flex items-center justify-between p-5 border-b border-border">
                    <h2 className="text-lg font-bold font-[family-name:var(--font-display)]">
                        Pedidos Recentes
                    </h2>
                    <Link
                        href="/dashboard/orders"
                        className="text-sm text-primary hover:text-primary/80 flex items-center gap-1 transition-colors"
                    >
                        Ver todos
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {orders.length === 0 ? (
                    <div className="p-8 text-center text-foreground/30">
                        <ShoppingCart className="w-10 h-10 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Nenhum pedido ainda</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-border text-left text-xs text-foreground/40 uppercase tracking-wider">
                                    <th className="px-5 py-3">Comprador</th>
                                    <th className="px-5 py-3">Rifa</th>
                                    <th className="px-5 py-3">Números</th>
                                    <th className="px-5 py-3">Total</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {orders.slice(0, 10).map((order) => (
                                    <tr key={order.id} className="hover:bg-white/[0.02] transition-colors">
                                        <td className="px-5 py-4">
                                            <div>
                                                <p className="text-sm font-medium">{order.buyerName}</p>
                                                <p className="text-xs text-foreground/40">{order.buyerPhone}</p>
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-sm text-foreground/70">
                                            {order.raffleTitle}
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {order.numbers.slice(0, 5).map((n) => (
                                                    <span key={n} className="px-2 py-0.5 text-xs font-[family-name:var(--font-mono)] bg-primary/10 text-primary rounded">
                                                        {String(n).padStart(3, "0")}
                                                    </span>
                                                ))}
                                                {order.numbers.length > 5 && (
                                                    <span className="px-2 py-0.5 text-xs text-foreground/40">
                                                        +{order.numbers.length - 5}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 text-sm font-[family-name:var(--font-mono)] font-medium">
                                            {formatCurrency(order.totalAmount)}
                                        </td>
                                        <td className="px-5 py-4">
                                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${order.status === "PAID"
                                                    ? "bg-emerald-500/15 text-emerald-400"
                                                    : order.status === "PENDING"
                                                        ? "bg-amber-500/15 text-amber-400"
                                                        : "bg-red-500/15 text-red-400"
                                                }`}>
                                                {order.status === "PAID" ? "Pago" : order.status === "PENDING" ? "Pendente" : "Cancelado"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

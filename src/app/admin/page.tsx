"use client";

import { useEffect, useState } from "react";
import {
    Users,
    Ticket,
    DollarSign,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight,
    Download,
} from "lucide-react";

interface Stats {
    totalUsers: number;
    totalSellers: number;
    totalBuyers: number;
    totalRaffles: number;
    activeRaffles: number;
    totalOrders: number;
    totalRevenue: number;
    totalCommission: number;
    revenueChart: { date: string; revenue: number; commission: number }[];
    topSellers: {
        id: string;
        name: string;
        email: string;
        status: string;
        raffleCount: number;
        revenue: number;
        commission: number;
    }[];
}

export default function AdminOverview() {
    const [stats, setStats] = useState<Stats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/admin/stats")
            .then((r) => r.json())
            .then((data) => {
                setStats(data);
                setLoading(false);
            });
    }, []);

    const handleExport = () => {
        window.open("/api/dashboard/export?type=all", "_blank");
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="glass-card p-5 animate-pulse">
                            <div className="h-4 w-20 bg-white/10 rounded mb-3" />
                            <div className="h-8 w-16 bg-white/10 rounded" />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (!stats) return null;

    const cards = [
        {
            label: "Receita Total",
            value: `R$ ${stats.totalRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
            icon: DollarSign,
            color: "from-emerald-500 to-green-600",
            textColor: "text-emerald-400",
        },
        {
            label: "Comissão Ganha",
            value: `R$ ${stats.totalCommission.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
            icon: TrendingUp,
            color: "from-violet-500 to-purple-600",
            textColor: "text-violet-400",
        },
        {
            label: "Usuários",
            value: stats.totalUsers,
            sub: `${stats.totalSellers} vendedores • ${stats.totalBuyers} compradores`,
            icon: Users,
            color: "from-blue-500 to-indigo-600",
            textColor: "text-blue-400",
        },
        {
            label: "Rifas Ativas",
            value: `${stats.activeRaffles} / ${stats.totalRaffles}`,
            icon: Ticket,
            color: "from-amber-500 to-orange-600",
            textColor: "text-amber-400",
        },
    ];

    // Simple bar chart using CSS
    const maxRevenue = Math.max(...stats.revenueChart.map((d) => d.revenue), 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Visão Geral
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Métricas da plataforma em tempo real
                    </p>
                </div>
                <button onClick={handleExport} className="btn-primary flex items-center gap-2 text-sm px-4 py-2">
                    <Download className="w-4 h-4" />
                    Exportar Excel
                </button>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div key={card.label} className="glass-card p-5 space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-foreground/40 uppercase tracking-wider">
                                {card.label}
                            </span>
                            <div
                                className={`w-8 h-8 rounded-lg bg-gradient-to-br ${card.color} flex items-center justify-center`}
                            >
                                <card.icon className="w-4 h-4 text-white" />
                            </div>
                        </div>
                        <p className={`text-2xl font-bold font-[family-name:var(--font-mono)] ${card.textColor}`}>
                            {card.value}
                        </p>
                        {card.sub && (
                            <p className="text-xs text-foreground/30">{card.sub}</p>
                        )}
                    </div>
                ))}
            </div>

            {/* Revenue Chart (CSS-based) */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-medium text-foreground/60 mb-4">
                    Receita — Últimos 30 dias
                </h3>
                <div className="flex items-end gap-[2px] h-40">
                    {stats.revenueChart.map((d) => (
                        <div key={d.date} className="flex-1 h-full flex flex-col justify-end items-center gap-1 group relative">
                            <div
                                className="w-full bg-gradient-to-t from-emerald-500/80 to-emerald-400/40 rounded-t transition-all hover:from-emerald-400 hover:to-emerald-300/60"
                                style={{
                                    height: `${Math.max((d.revenue / maxRevenue) * 100, 2)}%`,
                                    minHeight: "2px",
                                }}
                            />
                            {/* Tooltip */}
                            <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black/90 text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                                <p className="text-foreground/80">{d.date}</p>
                                <p className="text-emerald-400 font-mono">R$ {d.revenue.toFixed(2)}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex justify-between mt-2 text-[10px] text-foreground/20">
                    <span>{stats.revenueChart[0]?.date.slice(5)}</span>
                    <span>{stats.revenueChart[stats.revenueChart.length - 1]?.date.slice(5)}</span>
                </div>
            </div>

            {/* Top Sellers */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-medium text-foreground/60 mb-4">
                    Top Vendedores
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-foreground/30 text-xs uppercase tracking-wider">
                                <th className="pb-3 pr-4">Vendedor</th>
                                <th className="pb-3 pr-4">Status</th>
                                <th className="pb-3 pr-4">Rifas</th>
                                <th className="pb-3 pr-4 text-right">Receita</th>
                                <th className="pb-3 text-right">Comissão</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.topSellers.map((s, i) => (
                                <tr key={s.id} className="border-t border-border/30">
                                    <td className="py-3 pr-4">
                                        <div className="flex items-center gap-3">
                                            <span className="text-foreground/20 text-xs w-5">
                                                #{i + 1}
                                            </span>
                                            <div>
                                                <p className="font-medium">{s.name}</p>
                                                <p className="text-xs text-foreground/30">{s.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4">
                                        <span
                                            className={`text-xs px-2 py-0.5 rounded-full ${s.status === "ACTIVE"
                                                ? "bg-emerald-500/10 text-emerald-400"
                                                : "bg-red-500/10 text-red-400"
                                                }`}
                                        >
                                            {s.status === "ACTIVE" ? "Ativo" : "Suspenso"}
                                        </span>
                                    </td>
                                    <td className="py-3 pr-4 text-foreground/50">{s.raffleCount}</td>
                                    <td className="py-3 pr-4 text-right font-[family-name:var(--font-mono)] text-emerald-400">
                                        R$ {s.revenue.toFixed(2)}
                                    </td>
                                    <td className="py-3 text-right font-[family-name:var(--font-mono)] text-violet-400">
                                        R$ {s.commission.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                            {stats.topSellers.length === 0 && (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-foreground/30">
                                        Nenhum vendedor ainda
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

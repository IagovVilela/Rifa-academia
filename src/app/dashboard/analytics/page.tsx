"use client";

import { useEffect, useState } from "react";
import {
    DollarSign,
    TrendingUp,
    Hash,
    ShoppingCart,
    Download,
    Calendar,
} from "lucide-react";

interface Analytics {
    period: number;
    totalRevenue: number;
    totalCommission: number;
    netRevenue: number;
    totalOrders: number;
    totalSold: number;
    totalAvailable: number;
    totalReserved: number;
    raffleStats: {
        id: string;
        title: string;
        status: string;
        totalNumbers: number;
        sold: number;
        available: number;
        reserved: number;
        revenue: number;
        netRevenue: number;
    }[];
    revenueChart: { date: string; revenue: number; orders: number }[];
    numberDistribution: { name: string; value: number; color: string }[];
}

export default function AnalyticsPage() {
    const [data, setData] = useState<Analytics | null>(null);
    const [period, setPeriod] = useState(30);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/dashboard/analytics?period=${period}`)
            .then((r) => r.json())
            .then((d) => {
                setData(d);
                setLoading(false);
            });
    }, [period]);

    if (loading || !data) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-8 w-48 bg-white/10 rounded" />
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="glass-card p-5 h-24" />
                    ))}
                </div>
            </div>
        );
    }

    const maxRev = Math.max(...data.revenueChart.map((d) => d.revenue), 1);
    const totalNumbers = data.totalSold + data.totalAvailable + data.totalReserved;

    const cards = [
        { label: "Receita Líquida", value: `R$ ${data.netRevenue.toFixed(2)}`, icon: DollarSign, color: "text-emerald-400" },
        { label: "Total Vendidos", value: data.totalSold, icon: Hash, color: "text-blue-400" },
        { label: "Pedidos Pagos", value: data.totalOrders, icon: ShoppingCart, color: "text-violet-400" },
        { label: "Taxa Plataforma", value: `R$ ${data.totalCommission.toFixed(2)}`, icon: TrendingUp, color: "text-amber-400" },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Analytics
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Visão completa das suas vendas
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 bg-white/5 border border-border rounded-xl overflow-hidden">
                        {[7, 30, 90].map((p) => (
                            <button
                                key={p}
                                onClick={() => setPeriod(p)}
                                className={`px-3 py-2 text-xs font-medium transition-colors ${period === p
                                    ? "bg-primary/20 text-primary"
                                    : "text-foreground/40 hover:text-foreground"
                                    }`}
                            >
                                {p}d
                            </button>
                        ))}
                    </div>
                    <button
                        onClick={() => window.open("/api/dashboard/export?type=all", "_blank")}
                        className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                    >
                        <Download className="w-4 h-4" />
                        Excel
                    </button>
                </div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((c) => (
                    <div key={c.label} className="glass-card p-5">
                        <div className="flex items-center gap-2 mb-2">
                            <c.icon className="w-4 h-4 text-foreground/30" />
                            <span className="text-xs text-foreground/40">{c.label}</span>
                        </div>
                        <p className={`text-xl font-bold font-[family-name:var(--font-mono)] ${c.color}`}>
                            {c.value}
                        </p>
                    </div>
                ))}
            </div>

            {/* Revenue Chart + Number Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Revenue Chart */}
                <div className="lg:col-span-2 glass-card p-5">
                    <h3 className="text-sm font-medium text-foreground/60 mb-4">
                        Receita — {period} dias
                    </h3>
                    <div className="flex items-end gap-[2px] h-36">
                        {data.revenueChart.map((d) => (
                            <div key={d.date} className="flex-1 h-full flex flex-col justify-end items-center group relative">
                                <div
                                    className="w-full bg-gradient-to-t from-primary/80 to-primary/30 rounded-t hover:from-primary hover:to-primary/50 transition-all"
                                    style={{ height: `${Math.max((d.revenue / maxRev) * 100, 2)}%`, minHeight: "2px" }}
                                />
                                <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black/90 text-xs px-2 py-1 rounded whitespace-nowrap z-10">
                                    <p className="text-foreground/60">{d.date}</p>
                                    <p className="text-primary font-mono">R$ {d.revenue.toFixed(2)}</p>
                                    <p className="text-foreground/40">{d.orders} pedido(s)</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Donut Chart (CSS) */}
                <div className="glass-card p-5">
                    <h3 className="text-sm font-medium text-foreground/60 mb-4">
                        Distribuição
                    </h3>
                    <div className="flex items-center justify-center">
                        <div className="relative w-32 h-32">
                            <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                                {(() => {
                                    let offset = 0;
                                    return data.numberDistribution.map((d) => {
                                        const pct = totalNumbers > 0 ? (d.value / totalNumbers) * 100 : 0;
                                        const el = (
                                            <circle
                                                key={d.name}
                                                cx="18"
                                                cy="18"
                                                r="15.91549"
                                                fill="none"
                                                stroke={d.color}
                                                strokeWidth="3"
                                                strokeDasharray={`${pct} ${100 - pct}`}
                                                strokeDashoffset={`-${offset}`}
                                                className="transition-all duration-500"
                                            />
                                        );
                                        offset += pct;
                                        return el;
                                    });
                                })()}
                            </svg>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-center">
                                    <p className="text-lg font-bold">{totalNumbers}</p>
                                    <p className="text-[10px] text-foreground/30">total</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="space-y-2 mt-4">
                        {data.numberDistribution.map((d) => (
                            <div key={d.name} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                                    <span className="text-foreground/50">{d.name}</span>
                                </div>
                                <span className="font-[family-name:var(--font-mono)] text-foreground/70">{d.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Per-Raffle Stats */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-medium text-foreground/60 mb-4">
                    Desempenho por Rifa
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-foreground/30 text-xs uppercase tracking-wider border-b border-border">
                                <th className="pb-3 pr-4">Rifa</th>
                                <th className="pb-3 pr-4">Vendidos</th>
                                <th className="pb-3 pr-4">Progresso</th>
                                <th className="pb-3 pr-4 text-right">Receita</th>
                                <th className="pb-3 text-right">Líquido</th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.raffleStats.map((r) => (
                                <tr key={r.id} className="border-t border-border/30">
                                    <td className="py-3 pr-4">
                                        <p className="font-medium">{r.title}</p>
                                        <p className="text-xs text-foreground/30">{r.status}</p>
                                    </td>
                                    <td className="py-3 pr-4 font-[family-name:var(--font-mono)] text-foreground/60">
                                        {r.sold}/{r.totalNumbers}
                                    </td>
                                    <td className="py-3 pr-4">
                                        <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-primary rounded-full transition-all"
                                                style={{ width: `${(r.sold / r.totalNumbers) * 100}%` }}
                                            />
                                        </div>
                                    </td>
                                    <td className="py-3 pr-4 text-right font-[family-name:var(--font-mono)] text-emerald-400">
                                        R$ {r.revenue.toFixed(2)}
                                    </td>
                                    <td className="py-3 text-right font-[family-name:var(--font-mono)] text-blue-400">
                                        R$ {r.netRevenue.toFixed(2)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

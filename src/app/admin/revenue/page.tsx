"use client";

import { useEffect, useState } from "react";
import { DollarSign, Download, TrendingUp, Users } from "lucide-react";

interface Stats {
    totalRevenue: number;
    totalCommission: number;
    revenueChart: { date: string; revenue: number; commission: number }[];
    topSellers: {
        name: string;
        email: string;
        revenue: number;
        commission: number;
        raffleCount: number;
    }[];
}

export default function AdminRevenuePage() {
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

    if (loading || !stats) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-8 w-48 bg-white/10 rounded" />
                <div className="grid grid-cols-2 gap-4">
                    {[...Array(2)].map((_, i) => (
                        <div key={i} className="glass-card p-6 h-32" />
                    ))}
                </div>
            </div>
        );
    }

    const maxVal = Math.max(...stats.revenueChart.map((d) => d.revenue + d.commission), 1);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Receita
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Acompanhe a receita e comissões da plataforma
                    </p>
                </div>
                <button
                    onClick={() => window.open("/api/dashboard/export?type=orders", "_blank")}
                    className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                >
                    <Download className="w-4 h-4" />
                    Exportar Pedidos
                </button>
            </div>

            {/* Big numbers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="glass-card p-6">
                    <p className="text-xs text-foreground/40 uppercase tracking-wider mb-2">Receita Bruta</p>
                    <p className="text-3xl font-bold font-[family-name:var(--font-mono)] text-emerald-400">
                        R$ {stats.totalRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="glass-card p-6">
                    <p className="text-xs text-foreground/40 uppercase tracking-wider mb-2">Comissão Total</p>
                    <p className="text-3xl font-bold font-[family-name:var(--font-mono)] text-violet-400">
                        R$ {stats.totalCommission.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                </div>
                <div className="glass-card p-6">
                    <p className="text-xs text-foreground/40 uppercase tracking-wider mb-2">Receita Líquida Vendedores</p>
                    <p className="text-3xl font-bold font-[family-name:var(--font-mono)] text-blue-400">
                        R$ {(stats.totalRevenue - stats.totalCommission).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                </div>
            </div>

            {/* Stacked Chart */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-medium text-foreground/60 mb-4">
                    Receita vs Comissão — 30 dias
                </h3>
                <div className="flex items-end gap-[2px] h-44">
                    {stats.revenueChart.map((d) => {
                        const rH = (d.revenue / maxVal) * 100;
                        const cH = (d.commission / maxVal) * 100;
                        return (
                            <div key={d.date} className="flex-1 flex flex-col justify-end group relative h-full">
                                <div
                                    className="w-full bg-emerald-500/40 rounded-t-sm"
                                    style={{ height: `${rH}%`, minHeight: d.revenue > 0 ? "2px" : "0" }}
                                />
                                <div
                                    className="w-full bg-violet-500/60"
                                    style={{ height: `${cH}%`, minHeight: d.commission > 0 ? "2px" : "0" }}
                                />
                                <div className="absolute bottom-full mb-2 hidden group-hover:block bg-black/90 text-xs px-2 py-1 rounded whitespace-nowrap z-10 left-1/2 -translate-x-1/2">
                                    <p className="text-foreground/60">{d.date}</p>
                                    <p className="text-emerald-400">Receita: R$ {d.revenue.toFixed(2)}</p>
                                    <p className="text-violet-400">Comissão: R$ {d.commission.toFixed(2)}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="flex justify-between mt-2 text-[10px] text-foreground/20">
                    <span>{stats.revenueChart[0]?.date.slice(5)}</span>
                    <span>{stats.revenueChart[stats.revenueChart.length - 1]?.date.slice(5)}</span>
                </div>
                <div className="flex gap-4 mt-3 text-xs text-foreground/40">
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-emerald-500/40" /> Receita
                    </div>
                    <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 rounded bg-violet-500/60" /> Comissão
                    </div>
                </div>
            </div>

            {/* Revenue by Seller */}
            <div className="glass-card p-5">
                <h3 className="text-sm font-medium text-foreground/60 mb-4">
                    Receita por Vendedor
                </h3>
                <div className="space-y-3">
                    {stats.topSellers.map((s, i) => {
                        const maxRev = Math.max(...stats.topSellers.map((x) => x.revenue), 1);
                        return (
                            <div key={i} className="flex items-center gap-4">
                                <div className="w-32 truncate text-sm">{s.name}</div>
                                <div className="flex-1 h-6 bg-white/5 rounded-lg overflow-hidden relative">
                                    <div
                                        className="h-full bg-gradient-to-r from-emerald-500/60 to-emerald-400/40 rounded-lg transition-all"
                                        style={{ width: `${(s.revenue / maxRev) * 100}%` }}
                                    />
                                    <div
                                        className="absolute top-0 left-0 h-full bg-violet-500/30 rounded-lg"
                                        style={{ width: `${(s.commission / maxRev) * 100}%` }}
                                    />
                                </div>
                                <div className="text-right w-28">
                                    <p className="text-xs font-[family-name:var(--font-mono)] text-emerald-400">
                                        R$ {s.revenue.toFixed(2)}
                                    </p>
                                    <p className="text-[10px] font-[family-name:var(--font-mono)] text-violet-400">
                                        R$ {s.commission.toFixed(2)} com.
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                    {stats.topSellers.length === 0 && (
                        <p className="text-center text-foreground/30 py-4">Nenhum dado ainda</p>
                    )}
                </div>
            </div>
        </div>
    );
}

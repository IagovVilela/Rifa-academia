"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, Trash2, ExternalLink, Download } from "lucide-react";

interface RaffleData {
    id: string;
    title: string;
    slug: string;
    status: string;
    totalNumbers: number;
    soldCount: number;
    orderCount: number;
    pricePerNumber: number;
    commissionRate: number;
    revenue: number;
    commission: number;
    owner: { id: string; name: string; email: string };
    createdAt: string;
}

export default function AdminRafflesPage() {
    const [raffles, setRaffles] = useState<RaffleData[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("");

    const fetchRaffles = async () => {
        const params = new URLSearchParams();
        if (statusFilter) params.set("status", statusFilter);
        const res = await fetch(`/api/admin/raffles?${params}`);
        const data = await res.json();
        setRaffles(data.raffles || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchRaffles();
    }, [statusFilter]);

    const deleteRaffle = async (id: string, title: string) => {
        if (!confirm(`Excluir rifa "${title}"?`)) return;
        await fetch(`/api/raffles/${id}`, { method: "DELETE" });
        fetchRaffles();
    };

    const statusLabel: Record<string, string> = {
        DRAFT: "Rascunho",
        ACTIVE: "Ativa",
        PAUSED: "Pausada",
        CLOSED: "Encerrada",
        DRAWN: "Sorteada",
    };

    const statusColor: Record<string, string> = {
        DRAFT: "bg-gray-500/10 text-gray-400",
        ACTIVE: "bg-emerald-500/10 text-emerald-400",
        PAUSED: "bg-amber-500/10 text-amber-400",
        CLOSED: "bg-red-500/10 text-red-400",
        DRAWN: "bg-violet-500/10 text-violet-400",
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Todas as Rifas
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        {raffles.length} rifas na plataforma
                    </p>
                </div>
                <button
                    onClick={() => window.open("/api/dashboard/export?type=summary", "_blank")}
                    className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                >
                    <Download className="w-4 h-4" />
                    Exportar
                </button>
            </div>

            <div className="flex gap-3">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2.5 bg-white/5 border border-border rounded-xl text-sm text-foreground/70"
                >
                    <option value="">Todos os status</option>
                    <option value="ACTIVE">Ativas</option>
                    <option value="DRAFT">Rascunho</option>
                    <option value="PAUSED">Pausadas</option>
                    <option value="CLOSED">Encerradas</option>
                    <option value="DRAWN">Sorteadas</option>
                </select>
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-foreground/30 text-xs uppercase tracking-wider border-b border-border">
                                <th className="p-4">Rifa</th>
                                <th className="p-4">Vendedor</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Vendidos</th>
                                <th className="p-4 text-right">Receita</th>
                                <th className="p-4 text-right">Comissão</th>
                                <th className="p-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="border-t border-border/30">
                                        <td colSpan={7} className="p-4">
                                            <div className="h-4 bg-white/5 rounded animate-pulse" />
                                        </td>
                                    </tr>
                                ))
                            ) : raffles.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-foreground/30">
                                        Nenhuma rifa encontrada
                                    </td>
                                </tr>
                            ) : (
                                raffles.map((r) => (
                                    <tr key={r.id} className="border-t border-border/30 hover:bg-white/[0.02]">
                                        <td className="p-4">
                                            <p className="font-medium">{r.title}</p>
                                            <p className="text-xs text-foreground/30">/{r.slug}</p>
                                        </td>
                                        <td className="p-4">
                                            <p className="text-foreground/60">{r.owner.name}</p>
                                            <p className="text-xs text-foreground/30">{r.owner.email}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className={`text-xs px-2 py-0.5 rounded-full ${statusColor[r.status] || ""}`}>
                                                {statusLabel[r.status] || r.status}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-2">
                                                <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full bg-emerald-500 rounded-full"
                                                        style={{ width: `${(r.soldCount / r.totalNumbers) * 100}%` }}
                                                    />
                                                </div>
                                                <span className="text-xs text-foreground/40">
                                                    {r.soldCount}/{r.totalNumbers}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-right font-[family-name:var(--font-mono)] text-emerald-400">
                                            R$ {r.revenue.toFixed(2)}
                                        </td>
                                        <td className="p-4 text-right font-[family-name:var(--font-mono)] text-violet-400">
                                            R$ {r.commission.toFixed(2)} ({r.commissionRate}%)
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/rifa/${r.slug}`}
                                                    target="_blank"
                                                    className="p-1.5 rounded-lg hover:bg-white/10 text-foreground/30 hover:text-foreground transition-colors"
                                                    title="Ver rifa"
                                                >
                                                    <ExternalLink className="w-4 h-4" />
                                                </Link>
                                                <button
                                                    onClick={() => deleteRaffle(r.id, r.title)}
                                                    className="p-1.5 rounded-lg hover:bg-red-500/10 text-foreground/30 hover:text-red-400 transition-colors"
                                                    title="Excluir"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

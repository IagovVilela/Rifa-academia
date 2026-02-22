"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Plus,
    Ticket,
    TrendingUp,
    ExternalLink,
    Loader2,
    MoreVertical,
    Trash2,
    Eye,
    Pencil,
} from "lucide-react";
import { formatCurrency, getPercentage } from "@/lib/utils";

interface RaffleItem {
    id: string;
    title: string;
    slug: string;
    pricePerNumber: number;
    totalNumbers: number;
    status: string;
    images: string[];
    soldCount: number;
    reservedCount: number;
    revenue: number;
    drawnNumber: number | null;
    createdAt: string;
}

const statusColors: Record<string, string> = {
    ACTIVE: "bg-emerald-500/15 text-emerald-400",
    DRAFT: "bg-gray-500/15 text-gray-400",
    PAUSED: "bg-amber-500/15 text-amber-400",
    DRAWN: "bg-purple-500/15 text-purple-400",
    CLOSED: "bg-red-500/15 text-red-400",
};

const statusLabels: Record<string, string> = {
    ACTIVE: "Ativa",
    DRAFT: "Rascunho",
    PAUSED: "Pausada",
    DRAWN: "Sorteada",
    CLOSED: "Encerrada",
};

export default function RafflesPage() {
    const [raffles, setRaffles] = useState<RaffleItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [menuOpen, setMenuOpen] = useState<string | null>(null);

    useEffect(() => {
        const fetchRaffles = async () => {
            try {
                const res = await fetch("/api/dashboard/raffles");
                const data = await res.json();
                setRaffles(data.raffles || []);
            } catch (err) {
                console.error("Error fetching raffles:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchRaffles();
    }, []);

    const handleDelete = async (id: string) => {
        if (!confirm("Tem certeza que deseja excluir esta rifa?")) return;

        try {
            const res = await fetch(`/api/raffles/${id}`, { method: "DELETE" });
            if (res.ok) {
                setRaffles((prev) => prev.filter((r) => r.id !== id));
            }
        } catch (err) {
            console.error("Delete error:", err);
        }
        setMenuOpen(null);
    };

    const handleStatusChange = async (id: string, status: string) => {
        try {
            const res = await fetch(`/api/raffles/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            if (res.ok) {
                setRaffles((prev) =>
                    prev.map((r) => (r.id === id ? { ...r, status } : r))
                );
            }
        } catch (err) {
            console.error("Status change error:", err);
        }
        setMenuOpen(null);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Minhas Rifas
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Gerencie suas rifas e acompanhe as vendas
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

            {raffles.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <Ticket className="w-12 h-12 mx-auto mb-4 text-foreground/20" />
                    <h3 className="text-lg font-bold font-[family-name:var(--font-display)] mb-2">
                        Nenhuma rifa criada
                    </h3>
                    <p className="text-foreground/40 text-sm mb-6">
                        Comece criando sua primeira rifa
                    </p>
                    <Link
                        href="/dashboard/raffles/new"
                        className="btn-primary inline-flex items-center gap-2 px-6 py-3"
                    >
                        <Plus className="w-4 h-4" />
                        Criar Rifa
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4">
                    {raffles.map((raffle) => {
                        const percentage = getPercentage(raffle.soldCount, raffle.totalNumbers);
                        return (
                            <div key={raffle.id} className="glass-card p-5">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                    {/* Info */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="font-bold font-[family-name:var(--font-display)] truncate">
                                                {raffle.title}
                                            </h3>
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium flex-shrink-0 ${statusColors[raffle.status] || statusColors.DRAFT}`}>
                                                {statusLabels[raffle.status] || raffle.status}
                                            </span>
                                        </div>

                                        {/* Progress */}
                                        <div className="flex items-center gap-4 mb-3">
                                            <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-primary to-emerald-400 rounded-full transition-all duration-500"
                                                    style={{ width: `${percentage}%` }}
                                                />
                                            </div>
                                            <span className="text-sm font-[family-name:var(--font-mono)] text-foreground/60 flex-shrink-0">
                                                {percentage.toFixed(0)}%
                                            </span>
                                        </div>

                                        {/* Stats */}
                                        <div className="flex flex-wrap gap-4 text-xs text-foreground/50">
                                            <span className="flex items-center gap-1">
                                                <TrendingUp className="w-3 h-3" />
                                                {raffle.soldCount}/{raffle.totalNumbers} vendidos
                                            </span>
                                            <span className="font-[family-name:var(--font-mono)]">
                                                {formatCurrency(raffle.pricePerNumber)}/nº
                                            </span>
                                            <span className="font-[family-name:var(--font-mono)] text-emerald-400">
                                                {formatCurrency(raffle.revenue)} receita
                                            </span>
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <Link
                                            href={`/rifa/${raffle.slug}`}
                                            target="_blank"
                                            className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50 hover:text-foreground"
                                            title="Ver página pública"
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                        </Link>

                                        <div className="relative">
                                            <button
                                                onClick={() => setMenuOpen(menuOpen === raffle.id ? null : raffle.id)}
                                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-foreground/50 hover:text-foreground"
                                            >
                                                <MoreVertical className="w-4 h-4" />
                                            </button>

                                            {menuOpen === raffle.id && (
                                                <div className="absolute right-0 top-full mt-1 w-48 glass-card p-1 z-20 shadow-xl">
                                                    <Link
                                                        href={`/rifa/${raffle.slug}`}
                                                        className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition-colors"
                                                        onClick={() => setMenuOpen(null)}
                                                    >
                                                        <Eye className="w-4 h-4" /> Ver Rifa
                                                    </Link>
                                                    {raffle.status === "DRAFT" && (
                                                        <button
                                                            onClick={() => handleStatusChange(raffle.id, "ACTIVE")}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition-colors text-emerald-400"
                                                        >
                                                            <Ticket className="w-4 h-4" /> Ativar
                                                        </button>
                                                    )}
                                                    {raffle.status === "ACTIVE" && (
                                                        <button
                                                            onClick={() => handleStatusChange(raffle.id, "PAUSED")}
                                                            className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-white/10 transition-colors text-amber-400"
                                                        >
                                                            <Pencil className="w-4 h-4" /> Pausar
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(raffle.id)}
                                                        className="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-red-500/10 text-red-400 transition-colors"
                                                    >
                                                        <Trash2 className="w-4 h-4" /> Excluir
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

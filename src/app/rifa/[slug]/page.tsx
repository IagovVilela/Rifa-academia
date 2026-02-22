"use client";

import { useEffect, useCallback, useRef, useState } from "react";
import { useParams } from "next/navigation";
import Header from "@/components/layout/Header";
import RaffleHero from "@/components/raffle/RaffleHero";
import NumbersGrid from "@/components/raffle/NumbersGrid";
import CheckoutCart from "@/components/raffle/CheckoutCart";
import MobileCart from "@/components/raffle/MobileCart";
import HowItWorks from "@/components/sections/HowItWorks";
import Footer from "@/components/layout/Footer";
import { useCartStore } from "@/store/use-cart-store";
import type { RaffleData, RaffleNumberData } from "@/lib/types";
import { Loader2, AlertTriangle, RefreshCw, Wifi, WifiOff } from "lucide-react";

export default function RafflePage() {
    const params = useParams();
    const slug = params.slug as string;
    const { setNumbersMap, updateBulkStatus } = useCartStore();
    const [raffle, setRaffle] = useState<RaffleData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [sseConnected, setSseConnected] = useState(false);
    const eventSourceRef = useRef<EventSource | null>(null);

    // Fetch raffle data
    const fetchRaffle = useCallback(async () => {
        try {
            const res = await fetch(`/api/raffles/${slug}`);
            if (!res.ok) throw new Error("Rifa não encontrada");
            const data = await res.json();
            setRaffle(data.raffle);
            return data.raffle;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao carregar rifa");
            return null;
        }
    }, [slug]);

    // Fetch numbers (used for initial load only)
    const fetchNumbers = useCallback(async () => {
        try {
            const res = await fetch(`/api/raffles/${slug}/numbers`);
            if (!res.ok) return null;
            const data = await res.json();
            return data.numbers as RaffleNumberData[];
        } catch {
            return null;
        }
    }, [slug]);

    // Initial load
    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setLoading(true);
            const raffleData = await fetchRaffle();
            if (cancelled || !raffleData) {
                setLoading(false);
                return;
            }
            const numbers = await fetchNumbers();
            if (numbers && !cancelled) {
                setNumbersMap(numbers);
            }
            setLoading(false);
        };
        load();
        return () => { cancelled = true; };
    }, [fetchRaffle, fetchNumbers, setNumbersMap]);

    // SSE — real-time number status updates
    useEffect(() => {
        if (!raffle) return;

        let reconnectTimer: NodeJS.Timeout | null = null;
        let retryCount = 0;
        const maxRetries = 10;

        const connectSSE = () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
            }

            const es = new EventSource(`/api/raffles/${slug}/stream`);
            eventSourceRef.current = es;

            es.onopen = () => {
                setSseConnected(true);
                retryCount = 0;
            };

            es.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.type === "numbers" && data.numbers) {
                        const currentSelected = useCartStore.getState().selectedNumbers;
                        const updates = data.numbers
                            .filter((n: { number: number }) => !currentSelected.includes(n.number))
                            .map((n: { number: number; status: string }) => ({
                                number: n.number,
                                status: n.status,
                            }));
                        if (updates.length > 0) {
                            updateBulkStatus(updates);
                        }
                    }
                } catch {
                    // Invalid event data
                }
            };

            es.onerror = () => {
                setSseConnected(false);
                es.close();
                eventSourceRef.current = null;

                // Auto reconnect with backoff
                if (retryCount < maxRetries) {
                    const delay = Math.min(1000 * 2 ** retryCount, 30000);
                    retryCount++;
                    reconnectTimer = setTimeout(connectSSE, delay);
                }
            };
        };

        connectSSE();

        return () => {
            if (eventSourceRef.current) {
                eventSourceRef.current.close();
                eventSourceRef.current = null;
            }
            if (reconnectTimer) {
                clearTimeout(reconnectTimer);
            }
            setSseConnected(false);
        };
    }, [raffle, slug, updateBulkStatus]);

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center space-y-4">
                        <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto" />
                        <p className="text-foreground/50">Carregando rifa...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Error state
    if (error || !raffle) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <div className="flex-1 flex items-center justify-center">
                    <div className="text-center space-y-4 glass-card p-8 max-w-md">
                        <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
                        <h2 className="text-xl font-bold font-[family-name:var(--font-display)]">
                            {error || "Rifa não encontrada"}
                        </h2>
                        <p className="text-foreground/50 text-sm">
                            Verifique o link e tente novamente.
                        </p>
                        <button
                            onClick={() => window.location.reload()}
                            className="btn-primary inline-flex items-center gap-2 px-6 py-3"
                        >
                            <RefreshCw className="w-4 h-4" />
                            Tentar novamente
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            {/* Hero */}
            <RaffleHero raffle={raffle} />

            {/* Main Content: Grid + Cart */}
            <section id="numeros" className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Grid - 70% */}
                    <div className="w-full lg:w-[70%]">
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                                Escolha seus números
                            </h2>
                            <span className="bg-primary/10 text-primary text-xs font-bold px-2.5 py-1 rounded-full border border-primary/20">
                                {raffle.totalNumbers} números
                            </span>
                        </div>

                        {/* Legend */}
                        <div className="flex flex-wrap gap-4 mb-6 text-xs text-foreground/50">
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded bg-available border border-border" />
                                Disponível
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded bg-selected border border-selected" />
                                Selecionado
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded bg-reserved/30 border border-reserved/30" />
                                Reservado
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="w-4 h-4 rounded bg-sold/60 border border-white/5" />
                                Vendido
                            </div>
                        </div>

                        <NumbersGrid totalNumbers={raffle.totalNumbers} />
                    </div>

                    {/* Cart Sidebar - 30% (Desktop only) */}
                    <aside className="hidden lg:block lg:w-[30%]">
                        <CheckoutCart
                            pricePerNumber={raffle.pricePerNumber}
                            raffleTitle={raffle.title}
                            raffleSlug={slug}
                        />
                    </aside>
                </div>
            </section>

            {/* How it Works */}
            <HowItWorks />

            {/* Footer */}
            <Footer />

            {/* Mobile Cart (Bottom Sheet) */}
            <MobileCart pricePerNumber={raffle.pricePerNumber} raffleSlug={slug} />
        </div>
    );
}

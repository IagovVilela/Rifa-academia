"use client";

import { useEffect, useRef, useCallback } from "react";
import { Search, Filter } from "lucide-react";
import { useCartStore } from "@/store/use-cart-store";
import NumberItem from "./NumberItem";
import type { NumberStatus } from "@/lib/types";
import { useState } from "react";

interface NumbersGridProps {
    totalNumbers: number;
}

export default function NumbersGrid({ totalNumbers }: NumbersGridProps) {
    const gridRef = useRef<HTMLDivElement>(null);
    const { numbersMap, toggleNumber } = useCartStore();
    const [filter, setFilter] = useState<"ALL" | NumberStatus>("ALL");
    const [searchQuery, setSearchQuery] = useState("");

    // GSAP entrance animation
    useEffect(() => {
        const animate = async () => {
            const { gsap } = await import("gsap");
            if (!gridRef.current) return;

            const items = gridRef.current.querySelectorAll("[data-number-item]");
            gsap.fromTo(
                items,
                { opacity: 0, scale: 0.8, y: 10 },
                {
                    opacity: 1,
                    scale: 1,
                    y: 0,
                    duration: 0.3,
                    stagger: { amount: 0.8, from: "start", grid: "auto" },
                    ease: "back.out(1.4)",
                }
            );
        };

        if (numbersMap.size > 0) {
            animate();
        }
    }, [numbersMap.size > 0]); // eslint-disable-line react-hooks/exhaustive-deps

    const handleToggle = useCallback(
        (num: number) => {
            // Pop animation on click
            const el = document.querySelector(`[data-number="${num}"]`);
            if (el) {
                import("gsap").then(({ gsap }) => {
                    gsap.fromTo(
                        el,
                        { scale: 0.85 },
                        { scale: 1, duration: 0.4, ease: "elastic.out(1, 0.4)" }
                    );
                });
            }
            toggleNumber(num);
        },
        [toggleNumber]
    );

    // Generate number list
    const numbers = Array.from({ length: totalNumbers }, (_, i) => i + 1);

    // Filtered numbers
    const filteredNumbers = numbers.filter((num) => {
        const status = numbersMap.get(num) || "AVAILABLE";
        const matchesFilter = filter === "ALL" || status === filter;
        const matchesSearch =
            searchQuery === "" || String(num).includes(searchQuery);
        return matchesFilter && matchesSearch;
    });

    // Count by status
    const counts = {
        AVAILABLE: 0,
        SELECTED: 0,
        RESERVED: 0,
        SOLD: 0,
    };
    numbers.forEach((num) => {
        const status = numbersMap.get(num) || "AVAILABLE";
        if (status in counts) counts[status as keyof typeof counts]++;
    });

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                {/* Search */}
                <div className="relative w-full sm:w-auto">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                    <input
                        type="text"
                        placeholder="Buscar número..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value.replace(/\D/g, ""))}
                        className="w-full sm:w-48 pl-10 pr-4 py-2.5 glass-card bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                    />
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2 flex-wrap">
                    <Filter className="w-4 h-4 text-foreground/30" />
                    {(
                        [
                            { key: "ALL", label: "Todos", color: "text-foreground/60" },
                            { key: "AVAILABLE", label: `Livres (${counts.AVAILABLE})`, color: "text-foreground/60" },
                            { key: "SELECTED", label: `Meus (${counts.SELECTED})`, color: "text-primary" },
                            { key: "RESERVED", label: `Reservados (${counts.RESERVED})`, color: "text-reserved" },
                            { key: "SOLD", label: `Vendidos (${counts.SOLD})`, color: "text-foreground/40" },
                        ] as const
                    ).map((f) => (
                        <button
                            key={f.key}
                            onClick={() => setFilter(f.key as typeof filter)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${filter === f.key
                                    ? "bg-primary/20 text-primary border border-primary/30"
                                    : `bg-white/5 ${f.color} border border-transparent hover:border-border-hover hover:bg-white/10`
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Grid */}
            <div
                ref={gridRef}
                className="grid grid-cols-5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12 gap-2"
            >
                {filteredNumbers.map((num) => (
                    <div key={num} data-number-item data-number={num}>
                        <NumberItem
                            number={num}
                            status={numbersMap.get(num) || "AVAILABLE"}
                            onToggle={handleToggle}
                        />
                    </div>
                ))}
            </div>

            {/* Empty state */}
            {filteredNumbers.length === 0 && (
                <div className="text-center py-12 text-foreground/40">
                    <p className="text-lg">Nenhum número encontrado</p>
                    <p className="text-sm mt-1">Tente ajustar os filtros</p>
                </div>
            )}
        </div>
    );
}

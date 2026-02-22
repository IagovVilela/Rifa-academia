"use client";

import { useEffect, useRef } from "react";
import { Trophy, Users, TrendingUp, Clock } from "lucide-react";
import { formatCurrency, getPercentage } from "@/lib/utils";
import type { RaffleData } from "@/lib/types";

interface RaffleHeroProps {
    raffle: RaffleData;
}

export default function RaffleHero({ raffle }: RaffleHeroProps) {
    const heroRef = useRef<HTMLElement>(null);
    const progressRef = useRef<HTMLDivElement>(null);
    const countRef = useRef<HTMLSpanElement>(null);

    const percentage = getPercentage(raffle.soldCount, raffle.totalNumbers);
    const available = raffle.totalNumbers - raffle.soldCount - raffle.reservedCount;

    useEffect(() => {
        let gsapModule: typeof import("gsap") | null = null;

        const animate = async () => {
            gsapModule = await import("gsap");
            const gsap = gsapModule.gsap;

            if (!heroRef.current) return;

            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

            tl.fromTo(
                ".hero-image",
                { opacity: 0, y: 40, scale: 0.95 },
                { opacity: 1, y: 0, scale: 1, duration: 0.8 }
            )
                .fromTo(
                    ".hero-title",
                    { opacity: 0, x: -30 },
                    { opacity: 1, x: 0, duration: 0.6 },
                    "-=0.4"
                )
                .fromTo(
                    ".hero-desc",
                    { opacity: 0, x: -20 },
                    { opacity: 1, x: 0, duration: 0.5 },
                    "-=0.3"
                )
                .fromTo(
                    ".hero-stat",
                    { opacity: 0, y: 20 },
                    { opacity: 1, y: 0, duration: 0.4, stagger: 0.1 },
                    "-=0.2"
                );

            // Animate progress bar
            if (progressRef.current) {
                gsap.fromTo(
                    progressRef.current,
                    { width: "0%" },
                    { width: `${percentage}%`, duration: 1.5, ease: "power2.out", delay: 0.8 }
                );
            }

            // Animate count up
            if (countRef.current) {
                const obj = { val: 0 };
                gsap.to(obj, {
                    val: raffle.soldCount,
                    duration: 1.5,
                    delay: 0.8,
                    ease: "power2.out",
                    onUpdate: () => {
                        if (countRef.current) {
                            countRef.current.textContent = Math.round(obj.val).toString();
                        }
                    },
                });
            }
        };

        animate();
    }, [raffle.soldCount, percentage]);

    return (
        <section ref={heroRef} className="relative overflow-hidden py-8 lg:py-14">
            {/* Background gradient effects */}
            <div className="absolute inset-0 pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-[120px]" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
                    {/* Left: Text Content */}
                    <div className="space-y-6">
                        <div className="hero-title opacity-0">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/20 mb-4">
                                <Trophy className="w-3.5 h-3.5" />
                                RIFA ATIVA
                            </span>
                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-[family-name:var(--font-display)] leading-tight">
                                <span className="gradient-text">{raffle.title}</span>
                            </h1>
                        </div>

                        <p className="hero-desc text-lg text-foreground/60 leading-relaxed max-w-xl opacity-0">
                            {raffle.description}
                        </p>

                        {/* Price Badge */}
                        <div className="hero-stat opacity-0 inline-flex items-center gap-3 glass-card px-5 py-3">
                            <span className="text-foreground/50 text-sm">Cada número por apenas</span>
                            <span className="text-2xl font-bold text-primary font-[family-name:var(--font-mono)]">
                                {formatCurrency(raffle.pricePerNumber)}
                            </span>
                        </div>

                        {/* Progress Section */}
                        <div className="hero-stat opacity-0 space-y-3">
                            <div className="flex justify-between items-center text-sm">
                                <span className="text-foreground/50">Progresso da rifa</span>
                                <span className="font-bold text-primary font-[family-name:var(--font-mono)]">
                                    {percentage}%
                                </span>
                            </div>
                            <div className="h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                <div
                                    ref={progressRef}
                                    className="progress-bar-fill h-full"
                                    style={{ width: 0 }}
                                />
                            </div>
                        </div>

                        {/* Stats Grid */}
                        <div className="grid grid-cols-3 gap-3">
                            <div className="hero-stat opacity-0 glass-card p-4 text-center">
                                <Users className="w-5 h-5 text-primary mx-auto mb-2" />
                                <span ref={countRef} className="block text-2xl font-bold font-[family-name:var(--font-mono)]">
                                    0
                                </span>
                                <span className="text-xs text-foreground/40">Vendidos</span>
                            </div>
                            <div className="hero-stat opacity-0 glass-card p-4 text-center">
                                <TrendingUp className="w-5 h-5 text-secondary mx-auto mb-2" />
                                <span className="block text-2xl font-bold font-[family-name:var(--font-mono)]">
                                    {available}
                                </span>
                                <span className="text-xs text-foreground/40">Disponíveis</span>
                            </div>
                            <div className="hero-stat opacity-0 glass-card p-4 text-center">
                                <Clock className="w-5 h-5 text-yellow-400 mx-auto mb-2" />
                                <span className="block text-2xl font-bold font-[family-name:var(--font-mono)]">
                                    {raffle.totalNumbers}
                                </span>
                                <span className="text-xs text-foreground/40">Total</span>
                            </div>
                        </div>
                    </div>

                    {/* Right: Image */}
                    <div className="hero-image opacity-0 relative flex justify-center">
                        <div className="relative">
                            {/* Glow behind image */}
                            <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl blur-2xl opacity-50" />
                            <div className="relative glass-card overflow-hidden rounded-2xl">
                                <img
                                    src={raffle.images[0] || "/placeholder-prize.jpg"}
                                    alt={raffle.title}
                                    className="w-full h-auto max-h-[500px] object-cover"
                                    style={{ animation: "float 6s ease-in-out infinite" }}
                                />
                                {/* Price Overlay */}
                                <div className="absolute bottom-4 right-4 glass-card px-4 py-2 flex items-center gap-2">
                                    <span className="text-xs text-foreground/50">POR APENAS</span>
                                    <span className="text-lg font-bold text-primary font-[family-name:var(--font-mono)]">
                                        {formatCurrency(raffle.pricePerNumber)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

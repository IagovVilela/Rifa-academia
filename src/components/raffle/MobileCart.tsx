"use client";

import { useEffect, useRef, useState } from "react";
import { ShoppingCart, X, User, Phone, Sparkles, ChevronDown, AlertCircle } from "lucide-react";
import { useCartStore } from "@/store/use-cart-store";
import { formatCurrency, formatPhone } from "@/lib/utils";

interface MobileCartProps {
    pricePerNumber: number;
    raffleSlug: string;
}

export default function MobileCart({ pricePerNumber, raffleSlug }: MobileCartProps) {
    const { selectedNumbers, removeNumber, clearSelection } = useCartStore();
    const [isOpen, setIsOpen] = useState(false);
    const sheetRef = useRef<HTMLDivElement>(null);
    const [buyerName, setBuyerName] = useState("");
    const [buyerPhone, setBuyerPhone] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const total = selectedNumbers.length * pricePerNumber;

    useEffect(() => {
        const animateSheet = async () => {
            if (!sheetRef.current) return;
            const { gsap } = await import("gsap");

            if (isOpen) {
                gsap.fromTo(
                    sheetRef.current,
                    { y: "100%" },
                    { y: "0%", duration: 0.5, ease: "power3.out" }
                );
            } else {
                gsap.to(sheetRef.current, {
                    y: "100%",
                    duration: 0.3,
                    ease: "power3.in",
                });
            }
        };
        animateSheet();
    }, [isOpen]);

    // Prevent body scroll when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }
        return () => {
            document.body.style.overflow = "";
        };
    }, [isOpen]);

    const handleSubmit = async () => {
        if (selectedNumbers.length === 0 || !buyerName.trim() || !buyerPhone.trim())
            return;
        setIsSubmitting(true);
        setError(null);

        try {
            const res = await fetch(`/api/raffles/${raffleSlug}/reserve`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    numbers: selectedNumbers,
                    buyerName: buyerName.trim(),
                    buyerPhone: buyerPhone.trim(),
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Erro ao reservar números");
            }

            setSubmitted(true);

            const { updateBulkStatus } = useCartStore.getState();
            updateBulkStatus(
                selectedNumbers.map((n) => ({ number: n, status: "RESERVED" as const }))
            );

            setTimeout(() => {
                setSubmitted(false);
                clearSelection();
                setBuyerName("");
                setBuyerPhone("");
                setIsOpen(false);
            }, 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao reservar");
        } finally {
            setIsSubmitting(false);
        }
    };

    if (selectedNumbers.length === 0) return null;

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 left-4 right-4 z-30 btn-primary flex items-center justify-center gap-3 py-4 text-base shadow-2xl shadow-primary/30 lg:hidden"
                style={{ animation: "pulse-glow 2s ease-in-out infinite" }}
            >
                <ShoppingCart className="w-5 h-5" />
                <span>
                    {selectedNumbers.length} número{selectedNumbers.length > 1 ? "s" : ""}{" "}
                    selecionado{selectedNumbers.length > 1 ? "s" : ""}
                </span>
                <span className="font-[family-name:var(--font-mono)] font-bold">
                    • {formatCurrency(total)}
                </span>
            </button>

            {/* Overlay */}
            {isOpen && (
                <div
                    className="bottom-sheet-overlay lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Bottom Sheet */}
            <div
                ref={sheetRef}
                className="bottom-sheet p-6 space-y-5 lg:hidden"
                style={{ transform: "translateY(100%)" }}
            >
                {/* Handle Bar */}
                <div className="flex justify-center">
                    <div className="w-10 h-1 bg-white/20 rounded-full" />
                </div>

                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-primary" />
                        <h3 className="text-lg font-bold font-[family-name:var(--font-display)]">
                            Carrinho
                        </h3>
                        <span className="bg-primary/20 text-primary text-xs font-bold px-2 py-0.5 rounded-full">
                            {selectedNumbers.length}
                        </span>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                    >
                        <ChevronDown className="w-5 h-5" />
                    </button>
                </div>

                {/* Error */}
                {error && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Number Chips */}
                <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                    {selectedNumbers.map((num) => (
                        <span
                            key={num}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary text-sm font-[family-name:var(--font-mono)] font-semibold border border-primary/20"
                        >
                            {String(num).padStart(3, "0")}
                            <button onClick={() => removeNumber(num)}>
                                <X className="w-3 h-3 opacity-50" />
                            </button>
                        </span>
                    ))}
                </div>

                {/* Total */}
                <div className="flex justify-between items-center py-3 border-y border-border">
                    <span className="text-foreground/50">Total</span>
                    <span className="text-xl font-bold text-primary font-[family-name:var(--font-mono)]">
                        {formatCurrency(total)}
                    </span>
                </div>

                {/* Form */}
                <div className="space-y-3">
                    <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                        <input
                            type="text"
                            placeholder="Seu nome completo"
                            value={buyerName}
                            onChange={(e) => setBuyerName(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-all"
                        />
                    </div>
                    <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                        <input
                            type="tel"
                            placeholder="(00) 00000-0000"
                            value={buyerPhone}
                            onChange={(e) => setBuyerPhone(formatPhone(e.target.value))}
                            maxLength={15}
                            className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-all"
                        />
                    </div>
                </div>

                {/* Submit */}
                <button
                    onClick={handleSubmit}
                    disabled={
                        isSubmitting ||
                        selectedNumbers.length === 0 ||
                        !buyerName.trim() ||
                        !buyerPhone.trim()
                    }
                    className={`w-full btn-primary flex items-center justify-center gap-2 py-4 text-base ${submitted ? "!bg-green-600" : ""
                        }`}
                >
                    {isSubmitting ? (
                        <>
                            <span className="w-5 h-5 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                            Reservando...
                        </>
                    ) : submitted ? (
                        <>
                            <Sparkles className="w-5 h-5" />
                            Reserva Confirmada!
                        </>
                    ) : (
                        <>
                            <Sparkles className="w-5 h-5" />
                            Finalizar • {formatCurrency(total)}
                        </>
                    )}
                </button>

                <div className="flex justify-center">
                    <button
                        onClick={() => {
                            clearSelection();
                            setIsOpen(false);
                        }}
                        className="text-xs text-foreground/30 hover:text-danger transition-colors"
                    >
                        Limpar seleção
                    </button>
                </div>
            </div>
        </>
    );
}

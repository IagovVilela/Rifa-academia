"use client";

import { X, ShoppingCart, User, Phone, Sparkles, AlertCircle } from "lucide-react";
import { useState } from "react";
import { useCartStore } from "@/store/use-cart-store";
import { formatCurrency, formatPhone } from "@/lib/utils";

interface CheckoutCartProps {
    pricePerNumber: number;
    raffleTitle: string;
    raffleSlug: string;
}

export default function CheckoutCart({
    pricePerNumber,
    raffleTitle,
    raffleSlug,
}: CheckoutCartProps) {
    const { selectedNumbers, removeNumber, clearSelection } = useCartStore();
    const [buyerName, setBuyerName] = useState("");
    const [buyerPhone, setBuyerPhone] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const total = selectedNumbers.length * pricePerNumber;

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

            // Update number statuses to RESERVED in the store
            const { updateBulkStatus } = useCartStore.getState();
            updateBulkStatus(
                selectedNumbers.map((n) => ({ number: n, status: "RESERVED" as const }))
            );

            // Reset after 3s
            setTimeout(() => {
                setSubmitted(false);
                clearSelection();
                setBuyerName("");
                setBuyerPhone("");
            }, 3000);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao reservar");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="glass-card p-5 sticky top-4 space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5 text-primary" />
                    <h3 className="font-bold font-[family-name:var(--font-display)] text-lg">
                        Carrinho
                    </h3>
                </div>
                {selectedNumbers.length > 0 && (
                    <button
                        onClick={clearSelection}
                        className="text-xs text-foreground/40 hover:text-danger transition-colors"
                    >
                        Limpar tudo
                    </button>
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Selected Numbers */}
            {selectedNumbers.length === 0 ? (
                <div className="py-8 text-center text-foreground/30">
                    <ShoppingCart className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Nenhum número selecionado</p>
                    <p className="text-xs mt-1 text-foreground/20">
                        Clique nos números disponíveis para selecionar
                    </p>
                </div>
            ) : (
                <>
                    {/* Number Chips */}
                    <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                        {selectedNumbers.map((num) => (
                            <span
                                key={num}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/15 text-primary text-sm font-[family-name:var(--font-mono)] font-semibold border border-primary/20 group hover:bg-primary/25 transition-all"
                            >
                                {String(num).padStart(3, "0")}
                                <button
                                    onClick={() => removeNumber(num)}
                                    className="opacity-50 group-hover:opacity-100 transition-opacity"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        ))}
                    </div>

                    {/* Summary */}
                    <div className="space-y-2 pt-2 border-t border-border">
                        <div className="flex justify-between text-sm">
                            <span className="text-foreground/50">Números</span>
                            <span className="font-[family-name:var(--font-mono)]">
                                {selectedNumbers.length}x {formatCurrency(pricePerNumber)}
                            </span>
                        </div>
                        <div className="flex justify-between text-lg font-bold">
                            <span>Total</span>
                            <span className="text-primary font-[family-name:var(--font-mono)]">
                                {formatCurrency(total)}
                            </span>
                        </div>
                    </div>

                    {/* Form */}
                    <div className="space-y-3 pt-2 border-t border-border">
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                            <input
                                type="text"
                                placeholder="Seu nome completo"
                                value={buyerName}
                                onChange={(e) => setBuyerName(e.target.value)}
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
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
                                className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleSubmit}
                        disabled={
                            isSubmitting ||
                            selectedNumbers.length === 0 ||
                            !buyerName.trim() ||
                            !buyerPhone.trim()
                        }
                        className={`w-full btn-primary flex items-center justify-center gap-2 text-base py-4 ${submitted
                            ? "!bg-green-600"
                            : selectedNumbers.length > 0
                                ? "animate-[pulse-glow_2s_ease-in-out_infinite]"
                                : ""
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
                </>
            )}

            {/* Info */}
            <p className="text-xs text-foreground/20 text-center leading-relaxed">
                Ao finalizar, seus números serão reservados por 5 minutos para
                pagamento.
            </p>
        </div>
    );
}

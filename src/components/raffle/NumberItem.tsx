"use client";

import { memo, useCallback } from "react";
import { Check, Clock, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { NumberStatus } from "@/lib/types";

interface NumberItemProps {
    number: number;
    status: NumberStatus;
    onToggle: (num: number) => void;
}

function NumberItemBase({ number, status, onToggle }: NumberItemProps) {
    const handleClick = useCallback(() => {
        if (status === "RESERVED" || status === "SOLD") return;
        onToggle(number);
    }, [number, status, onToggle]);

    const isInteractive = status === "AVAILABLE" || status === "SELECTED";

    return (
        <button
            onClick={handleClick}
            disabled={!isInteractive}
            aria-label={`Número ${number} - ${status === "AVAILABLE" ? "Disponível" : status === "SELECTED" ? "Selecionado" : status === "RESERVED" ? "Reservado" : "Vendido"}`}
            className={cn(
                "relative flex items-center justify-center rounded-lg font-[family-name:var(--font-mono)] text-sm font-semibold transition-all duration-200 aspect-square select-none",
                // Available
                status === "AVAILABLE" &&
                "bg-available border border-border hover:bg-available-hover hover:border-border-hover hover:scale-105 hover:shadow-lg hover:shadow-primary/5 cursor-pointer text-foreground/70",
                // Selected
                status === "SELECTED" &&
                "bg-selected text-white scale-[1.02] shadow-lg shadow-selected-glow border border-selected cursor-pointer ring-2 ring-primary/30",
                // Reserved
                status === "RESERVED" &&
                "bg-reserved/20 border border-reserved/30 text-reserved cursor-not-allowed opacity-70",
                // Sold
                status === "SOLD" &&
                "bg-sold/60 border border-white/5 text-foreground/30 cursor-not-allowed"
            )}
        >
            {/* Number text */}
            <span className={cn(
                status === "SOLD" && "line-through",
            )}>
                {String(number).padStart(3, "0")}
            </span>

            {/* Status Icon Overlay */}
            {status === "SELECTED" && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center shadow-md">
                    <Check className="w-2.5 h-2.5 text-background" strokeWidth={3} />
                </span>
            )}
            {status === "RESERVED" && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-reserved rounded-full flex items-center justify-center">
                    <Clock className="w-2.5 h-2.5 text-background" strokeWidth={3} />
                </span>
            )}
            {status === "SOLD" && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-sold rounded-full flex items-center justify-center">
                    <Lock className="w-2.5 h-2.5 text-foreground/50" strokeWidth={3} />
                </span>
            )}
        </button>
    );
}

const NumberItem = memo(NumberItemBase, (prev, next) => {
    return prev.number === next.number && prev.status === next.status;
});

export default NumberItem;

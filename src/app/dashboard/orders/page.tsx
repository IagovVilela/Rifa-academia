"use client";

import { useEffect, useState } from "react";
import {
    ShoppingCart,
    Loader2,
    Check,
    Clock,
    X as XIcon,
    Search,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";

interface Order {
    id: string;
    buyerName: string;
    buyerPhone: string;
    totalAmount: number;
    status: string;
    raffleTitle: string;
    raffleSlug: string;
    numbers: number[];
    createdAt: string;
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>("ALL");
    const [search, setSearch] = useState("");
    const [confirming, setConfirming] = useState<string | null>(null);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const params = new URLSearchParams();
                if (filter !== "ALL") params.set("status", filter);
                const res = await fetch(`/api/dashboard/orders?${params}`);
                const data = await res.json();
                setOrders(data.orders || []);
            } catch (err) {
                console.error("Error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, [filter]);

    const handleConfirm = async (orderId: string, raffleSlug: string) => {
        setConfirming(orderId);
        try {
            const res = await fetch(`/api/raffles/${raffleSlug}/confirm`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId }),
            });

            if (res.ok) {
                setOrders((prev) =>
                    prev.map((o) =>
                        o.id === orderId ? { ...o, status: "PAID" } : o
                    )
                );
            }
        } catch (err) {
            console.error("Confirm error:", err);
        }
        setConfirming(null);
    };

    const filteredOrders = orders.filter((o) =>
        search
            ? o.buyerName.toLowerCase().includes(search.toLowerCase()) ||
            o.buyerPhone.includes(search)
            : true
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                    Pedidos
                </h1>
                <p className="text-foreground/50 text-sm mt-1">
                    Gerencie e confirme pagamentos
                </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Buscar por nome ou telefone..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 transition-all"
                    />
                </div>
                <div className="flex gap-2">
                    {[
                        { value: "ALL", label: "Todos" },
                        { value: "PENDING", label: "Pendentes" },
                        { value: "PAID", label: "Pagos" },
                    ].map((f) => (
                        <button
                            key={f.value}
                            onClick={() => setFilter(f.value)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === f.value
                                ? "bg-primary/15 text-primary border border-primary/30"
                                : "bg-white/5 text-foreground/50 border border-border hover:bg-white/10"
                                }`}
                        >
                            {f.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders */}
            {filteredOrders.length === 0 ? (
                <div className="glass-card p-12 text-center">
                    <ShoppingCart className="w-12 h-12 mx-auto mb-4 text-foreground/20" />
                    <p className="text-foreground/40 text-sm">Nenhum pedido encontrado</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredOrders.map((order) => (
                        <div key={order.id} className="glass-card p-5">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-3 mb-2">
                                        <h3 className="font-bold text-sm">{order.buyerName}</h3>
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${order.status === "PAID"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : order.status === "PENDING"
                                                ? "bg-amber-500/15 text-amber-400"
                                                : "bg-red-500/15 text-red-400"
                                            }`}>
                                            {order.status === "PAID" && <Check className="w-3 h-3" />}
                                            {order.status === "PENDING" && <Clock className="w-3 h-3" />}
                                            {order.status === "CANCELLED" && <XIcon className="w-3 h-3" />}
                                            {order.status === "PAID" ? "Pago" : order.status === "PENDING" ? "Pendente" : "Cancelado"}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-xs text-foreground/50">
                                        <span>{order.buyerPhone}</span>
                                        <span>{order.raffleTitle}</span>
                                        <span className="font-[family-name:var(--font-mono)]">
                                            {order.numbers.length} nº • {formatCurrency(order.totalAmount)}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1 mt-2">
                                        {order.numbers.map((n) => (
                                            <span key={n} className="px-1.5 py-0.5 text-[10px] font-[family-name:var(--font-mono)] bg-primary/10 text-primary rounded">
                                                {String(n).padStart(3, "0")}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {order.status === "PENDING" && (
                                    <button
                                        onClick={() => handleConfirm(order.id, order.raffleSlug)}
                                        disabled={confirming === order.id}
                                        className="btn-primary inline-flex items-center gap-2 px-4 py-2 text-sm flex-shrink-0"
                                    >
                                        {confirming === order.id ? (
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Check className="w-4 h-4" />
                                        )}
                                        Confirmar
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

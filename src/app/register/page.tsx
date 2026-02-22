"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserPlus, Eye, EyeOff, Mail, Lock, User, Loader2, AlertCircle, Store, ShoppingBag } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"BUYER" | "SELLER">("SELLER");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/auth/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password, role }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Erro ao cadastrar");
            }

            if (data.user.role === "SELLER") {
                router.push("/dashboard");
            } else {
                router.push("/");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao cadastrar");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 py-12">
            <div className="fixed inset-0 -z-10">
                <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl" />
                <div className="absolute bottom-1/3 left-1/3 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
            </div>

            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <Link href="/" className="inline-block">
                        <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                            Rifa Premium
                        </h1>
                    </Link>
                    <p className="text-foreground/50 mt-2 text-sm">
                        Crie sua conta e comece a vender
                    </p>
                </div>

                <div className="glass-card p-8 space-y-6">
                    <div className="flex items-center gap-3 pb-4 border-b border-border">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                            <UserPlus className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold font-[family-name:var(--font-display)]">
                                Cadastro
                            </h2>
                            <p className="text-xs text-foreground/40">
                                Crie sua conta gratuita
                            </p>
                        </div>
                    </div>

                    {error && (
                        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Role Selector */}
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setRole("SELLER")}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "SELLER"
                                    ? "bg-primary/15 border-primary/40 text-primary"
                                    : "bg-white/5 border-border text-foreground/50 hover:border-border/80"
                                    }`}
                            >
                                <Store className="w-4 h-4" />
                                Vendedor
                            </button>
                            <button
                                type="button"
                                onClick={() => setRole("BUYER")}
                                className={`p-3 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2 ${role === "BUYER"
                                    ? "bg-primary/15 border-primary/40 text-primary"
                                    : "bg-white/5 border-border text-foreground/50 hover:border-border/80"
                                    }`}
                            >
                                <ShoppingBag className="w-4 h-4" />
                                Comprador
                            </button>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm text-foreground/70 font-medium">Nome</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Seu nome completo"
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm text-foreground/70 font-medium">E-mail</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="seu@email.com"
                                    required
                                    className="w-full pl-10 pr-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm text-foreground/70 font-medium">Senha</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Mínimo 6 caracteres"
                                    required
                                    minLength={6}
                                    className="w-full pl-10 pr-12 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-foreground/30 hover:text-foreground/60 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full btn-primary flex items-center justify-center gap-2 py-3.5"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    Criando conta...
                                </>
                            ) : (
                                <>
                                    <UserPlus className="w-4 h-4" />
                                    Criar conta
                                </>
                            )}
                        </button>
                    </form>

                    <p className="text-center text-sm text-foreground/40">
                        Já tem uma conta?{" "}
                        <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors">
                            Faça login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

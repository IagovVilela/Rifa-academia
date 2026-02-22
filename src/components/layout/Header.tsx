"use client";

import { Ticket, Menu, X, LogIn, LayoutDashboard, LogOut, Shield } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";

interface UserInfo {
    name: string;
    role: string;
}

export default function Header() {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [user, setUser] = useState<UserInfo | null>(null);

    useEffect(() => {
        const checkUser = async () => {
            try {
                const res = await fetch("/api/auth/me");
                if (res.ok) {
                    const data = await res.json();
                    if (data.user) setUser(data.user);
                }
            } catch {
                // Not logged in
            }
        };
        checkUser();
    }, []);

    const handleLogout = async () => {
        await fetch("/api/auth/logout", { method: "POST" });
        setUser(null);
        window.location.href = "/";
    };

    return (
        <header className="sticky top-0 z-30 bg-background/60 backdrop-blur-xl border-b border-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
                            <Ticket className="w-5 h-5 text-background" />
                        </div>
                        <span className="text-xl font-bold font-[family-name:var(--font-display)] gradient-text">
                            RifaPro
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-6">
                        <Link
                            href="/"
                            className="text-sm text-foreground/50 hover:text-foreground transition-colors"
                        >
                            Explorar
                        </Link>
                        <Link
                            href="/vender"
                            className="text-sm text-foreground/50 hover:text-foreground transition-colors"
                        >
                            Vender
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-4">
                                <span className="text-xs text-foreground/30 hidden lg:block">
                                    Olá, {user.name.split(" ")[0]}
                                </span>
                                {user.role === "ADMIN" && (
                                    <Link
                                        href="/admin"
                                        className="text-sm text-red-400 hover:text-red-300 transition-colors flex items-center gap-1.5 font-medium"
                                    >
                                        <Shield className="w-4 h-4" />
                                        Painel Admin
                                    </Link>
                                )}
                                {user.role === "SELLER" && (
                                    <Link
                                        href="/dashboard"
                                        className="text-sm text-primary hover:text-primary/80 transition-colors flex items-center gap-1.5 font-medium"
                                    >
                                        <LayoutDashboard className="w-4 h-4" />
                                        Painel Vendedor
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="p-2 rounded-lg hover:bg-white/5 text-foreground/30 hover:text-red-400 transition-all"
                                    title="Sair"
                                >
                                    <LogOut className="w-4 h-4" />
                                </button>
                            </div>
                        ) : (
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/login"
                                    className="text-sm text-foreground/50 hover:text-foreground transition-colors flex items-center gap-1.5"
                                >
                                    <LogIn className="w-4 h-4" />
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="btn-primary text-sm px-4 py-2"
                                >
                                    Criar Minha Rifa
                                </Link>
                            </div>
                        )}
                    </nav>

                    {/* Mobile Toggle */}
                    <button
                        className="md:hidden w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-border hover:bg-white/10 transition-colors"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        {mobileMenuOpen ? (
                            <X className="w-5 h-5" />
                        ) : (
                            <Menu className="w-5 h-5" />
                        )}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden py-4 space-y-3 border-t border-border">
                        <Link
                            href="/"
                            className="block text-sm text-foreground/50 hover:text-foreground py-2 transition-colors"
                        >
                            Explorar Rifas
                        </Link>
                        <Link
                            href="/vender"
                            className="block text-sm text-foreground/50 hover:text-foreground py-2 transition-colors"
                        >
                            Venda Suas Rifas
                        </Link>
                        {user ? (
                            <>
                                {user.role === "ADMIN" && (
                                    <Link
                                        href="/admin"
                                        className="block text-sm text-red-400 py-2 transition-colors"
                                    >
                                        Painel Admin
                                    </Link>
                                )}
                                {user.role === "SELLER" && (
                                    <Link
                                        href="/dashboard"
                                        className="block text-sm text-primary py-2 transition-colors"
                                    >
                                        Painel Vendedor
                                    </Link>
                                )}
                                <button
                                    onClick={handleLogout}
                                    className="block text-sm text-foreground/30 py-2 transition-colors"
                                >
                                    Sair
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    className="block text-sm text-foreground/50 hover:text-foreground py-2 transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    href="/register"
                                    className="btn-primary text-sm px-4 py-2 inline-block"
                                >
                                    Criar Minha Rifa
                                </Link>
                            </>
                        )}
                    </div>
                )}
            </div>
        </header>
    );
}

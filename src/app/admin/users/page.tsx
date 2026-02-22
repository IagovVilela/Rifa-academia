"use client";

import { useEffect, useState } from "react";
import {
    Search,
    Filter,
    UserCheck,
    UserX,
    Trash2,
    Download,
    Shield,
    Store,
    ShoppingCart,
} from "lucide-react";

interface UserData {
    id: string;
    name: string;
    email: string;
    role: string;
    status: string;
    createdAt: string;
    _count: { raffles: number; orders: number };
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");

    const fetchUsers = async () => {
        const params = new URLSearchParams();
        if (search) params.set("search", search);
        if (roleFilter) params.set("role", roleFilter);
        if (statusFilter) params.set("status", statusFilter);

        const res = await fetch(`/api/admin/users?${params}`);
        const data = await res.json();
        setUsers(data.users || []);
        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, [roleFilter, statusFilter]);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        fetchUsers();
    };

    const updateUserStatus = async (id: string, status: string) => {
        await fetch(`/api/admin/users/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
        });
        fetchUsers();
    };

    const deleteUser = async (id: string, name: string) => {
        if (!confirm(`Tem certeza que deseja excluir ${name}?`)) return;
        await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
        fetchUsers();
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case "ADMIN": return <Shield className="w-3.5 h-3.5" />;
            case "SELLER": return <Store className="w-3.5 h-3.5" />;
            default: return <ShoppingCart className="w-3.5 h-3.5" />;
        }
    };

    const getRoleLabel = (role: string) => {
        switch (role) {
            case "ADMIN": return "Admin";
            case "SELLER": return "Vendedor";
            default: return "Comprador";
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Usuários
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        {users.length} usuários cadastrados
                    </p>
                </div>
                <button
                    onClick={() => window.open("/api/dashboard/export?type=all", "_blank")}
                    className="btn-primary flex items-center gap-2 text-sm px-4 py-2"
                >
                    <Download className="w-4 h-4" />
                    Exportar
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
                <form onSubmit={handleSearch} className="flex-1 min-w-[200px]">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar por nome ou email..."
                            className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-border rounded-xl text-sm focus:outline-none focus:border-red-500/50"
                        />
                    </div>
                </form>
                <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3 py-2.5 bg-white/5 border border-border rounded-xl text-sm text-foreground/70"
                >
                    <option value="">Todos os tipos</option>
                    <option value="SELLER">Vendedores</option>
                    <option value="BUYER">Compradores</option>
                    <option value="ADMIN">Admins</option>
                </select>
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3 py-2.5 bg-white/5 border border-border rounded-xl text-sm text-foreground/70"
                >
                    <option value="">Todos os status</option>
                    <option value="ACTIVE">Ativos</option>
                    <option value="SUSPENDED">Suspensos</option>
                </select>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-foreground/30 text-xs uppercase tracking-wider border-b border-border">
                                <th className="p-4">Usuário</th>
                                <th className="p-4">Tipo</th>
                                <th className="p-4">Status</th>
                                <th className="p-4">Rifas</th>
                                <th className="p-4">Pedidos</th>
                                <th className="p-4">Cadastro</th>
                                <th className="p-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                [...Array(5)].map((_, i) => (
                                    <tr key={i} className="border-t border-border/30">
                                        <td colSpan={7} className="p-4">
                                            <div className="h-4 bg-white/5 rounded animate-pulse" />
                                        </td>
                                    </tr>
                                ))
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-foreground/30">
                                        Nenhum usuário encontrado
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} className="border-t border-border/30 hover:bg-white/[0.02] transition-colors">
                                        <td className="p-4">
                                            <p className="font-medium">{u.name}</p>
                                            <p className="text-xs text-foreground/30">{u.email}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className="flex items-center gap-1.5 text-xs text-foreground/50">
                                                {getRoleIcon(u.role)}
                                                {getRoleLabel(u.role)}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <span
                                                className={`text-xs px-2 py-0.5 rounded-full ${u.status === "ACTIVE"
                                                        ? "bg-emerald-500/10 text-emerald-400"
                                                        : "bg-red-500/10 text-red-400"
                                                    }`}
                                            >
                                                {u.status === "ACTIVE" ? "Ativo" : "Suspenso"}
                                            </span>
                                        </td>
                                        <td className="p-4 text-foreground/50">{u._count.raffles}</td>
                                        <td className="p-4 text-foreground/50">{u._count.orders}</td>
                                        <td className="p-4 text-foreground/40 text-xs">
                                            {new Date(u.createdAt).toLocaleDateString("pt-BR")}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center justify-end gap-1">
                                                {u.role !== "ADMIN" && (
                                                    <>
                                                        {u.status === "ACTIVE" ? (
                                                            <button
                                                                onClick={() => updateUserStatus(u.id, "SUSPENDED")}
                                                                title="Suspender"
                                                                className="p-1.5 rounded-lg hover:bg-red-500/10 text-foreground/30 hover:text-red-400 transition-colors"
                                                            >
                                                                <UserX className="w-4 h-4" />
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => updateUserStatus(u.id, "ACTIVE")}
                                                                title="Ativar"
                                                                className="p-1.5 rounded-lg hover:bg-emerald-500/10 text-foreground/30 hover:text-emerald-400 transition-colors"
                                                            >
                                                                <UserCheck className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                        <button
                                                            onClick={() => deleteUser(u.id, u.name)}
                                                            title="Excluir"
                                                            className="p-1.5 rounded-lg hover:bg-red-500/10 text-foreground/30 hover:text-red-400 transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

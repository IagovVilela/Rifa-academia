"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
    Ticket,
    DollarSign,
    Hash,
    Type,
    FileText,
    Loader2,
    AlertCircle,
    ArrowLeft,
    Sparkles,
    Upload,
    X,
    ImageIcon,
} from "lucide-react";
import Link from "next/link";

export default function NewRafflePage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [pricePerNumber, setPricePerNumber] = useState("");
    const [totalNumbers, setTotalNumbers] = useState("100");
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Show preview immediately
        const reader = new FileReader();
        reader.onload = (ev) => setImagePreview(ev.target?.result as string);
        reader.readAsDataURL(file);

        setUploading(true);
        setError(null);

        try {
            const formData = new FormData();
            formData.append("file", file);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Erro no upload");
            }

            setImageUrl(data.url);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro no upload");
            setImagePreview(null);
        } finally {
            setUploading(false);
        }
    };

    const removeImage = () => {
        setImageUrl(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("/api/raffles", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    title,
                    description,
                    pricePerNumber,
                    totalNumbers,
                    images: imageUrl ? [imageUrl] : [],
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || "Erro ao criar rifa");
            }

            router.push("/dashboard/raffles");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Erro ao criar rifa");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div className="flex items-center gap-4">
                <Link
                    href="/dashboard/raffles"
                    className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5" />
                </Link>
                <div>
                    <h1 className="text-2xl font-bold font-[family-name:var(--font-display)]">
                        Nova Rifa
                    </h1>
                    <p className="text-foreground/50 text-sm mt-1">
                        Preencha os dados para criar uma nova rifa
                    </p>
                </div>
            </div>

            <div className="glass-card p-6 space-y-6">
                {error && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Image Upload */}
                    <div className="space-y-1.5">
                        <label className="text-sm text-foreground/70 font-medium flex items-center gap-2">
                            <ImageIcon className="w-4 h-4" /> Imagem do Prêmio
                        </label>

                        {imagePreview ? (
                            <div className="relative rounded-xl overflow-hidden border border-border">
                                <img
                                    src={imagePreview}
                                    alt="Preview"
                                    className="w-full h-48 object-cover"
                                />
                                {uploading && (
                                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                        <Loader2 className="w-8 h-8 text-primary animate-spin" />
                                    </div>
                                )}
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                                {imageUrl && (
                                    <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-emerald-500/20 text-emerald-400 text-xs font-medium">
                                        ✓ Enviado
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => fileInputRef.current?.click()}
                                className="w-full h-40 border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-3 hover:border-primary/40 hover:bg-primary/5 transition-all cursor-pointer"
                            >
                                <Upload className="w-8 h-8 text-foreground/30" />
                                <div className="text-center">
                                    <p className="text-sm text-foreground/50">
                                        Clique para enviar uma imagem
                                    </p>
                                    <p className="text-xs text-foreground/30 mt-1">
                                        JPEG, PNG, WebP ou GIF • Máx 5MB
                                    </p>
                                </div>
                            </button>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/gif"
                            onChange={handleImageUpload}
                            className="hidden"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm text-foreground/70 font-medium flex items-center gap-2">
                            <Type className="w-4 h-4" /> Título
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Ex: iPhone 16 Pro Max"
                            required
                            className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                        />
                    </div>

                    <div className="space-y-1.5">
                        <label className="text-sm text-foreground/70 font-medium flex items-center gap-2">
                            <FileText className="w-4 h-4" /> Descrição
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Descreva o prêmio e regras da rifa..."
                            required
                            rows={4}
                            className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label className="text-sm text-foreground/70 font-medium flex items-center gap-2">
                                <DollarSign className="w-4 h-4" /> Preço por Número (R$)
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                value={pricePerNumber}
                                onChange={(e) => setPricePerNumber(e.target.value)}
                                placeholder="2.50"
                                required
                                className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground placeholder:text-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all font-[family-name:var(--font-mono)]"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-sm text-foreground/70 font-medium flex items-center gap-2">
                                <Hash className="w-4 h-4" /> Total de Números
                            </label>
                            <select
                                value={totalNumbers}
                                onChange={(e) => setTotalNumbers(e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-border rounded-xl text-sm text-foreground focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/30 transition-all"
                            >
                                <option value="50">50 números</option>
                                <option value="100">100 números</option>
                                <option value="150">150 números</option>
                                <option value="200">200 números</option>
                                <option value="300">300 números</option>
                                <option value="500">500 números</option>
                                <option value="1000">1000 números</option>
                            </select>
                        </div>
                    </div>

                    {/* Preview */}
                    {title && pricePerNumber && (
                        <div className="p-4 rounded-xl border border-border/50 bg-white/[0.02] space-y-2">
                            <p className="text-xs text-foreground/40 uppercase tracking-wider">
                                Prévia
                            </p>
                            <div className="flex items-center gap-3">
                                {imagePreview ? (
                                    <img src={imagePreview} alt="" className="w-10 h-10 rounded-xl object-cover" />
                                ) : (
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-500 flex items-center justify-center">
                                        <Ticket className="w-5 h-5 text-white" />
                                    </div>
                                )}
                                <div>
                                    <p className="font-bold text-sm">{title}</p>
                                    <p className="text-xs text-foreground/40 font-[family-name:var(--font-mono)]">
                                        {totalNumbers} números • R$ {parseFloat(pricePerNumber || "0").toFixed(2)} cada
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || uploading}
                        className="w-full btn-primary flex items-center justify-center gap-2 py-3.5"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Criando...
                            </>
                        ) : (
                            <>
                                <Sparkles className="w-4 h-4" />
                                Criar Rifa
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

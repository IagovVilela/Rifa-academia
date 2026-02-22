import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import {
    Rocket,
    BarChart3,
    Shield,
    Zap,
    DollarSign,
    Users,
    ArrowRight,
    CheckCircle2,
    Sparkles,
} from "lucide-react";

const features = [
    {
        icon: Rocket,
        title: "Comece em Minutos",
        desc: "Crie sua conta, configure sua rifa e comece a vender imediatamente. Sem burocracia.",
    },
    {
        icon: BarChart3,
        title: "Analytics Completo",
        desc: "Acompanhe vendas, receita e desempenho em tempo real com dashboards interativos.",
    },
    {
        icon: Shield,
        title: "Pagamento Seguro",
        desc: "Transações protegidas com rastreamento completo de cada número vendido.",
    },
    {
        icon: Zap,
        title: "Tempo Real",
        desc: "Atualizações instantâneas via SSE. Seus clientes veem os números vendidos ao vivo.",
    },
    {
        icon: DollarSign,
        title: "Ganhe Mais",
        desc: "Comissão justa e transparente. Receba seus pagamentos de forma rápida e segura.",
    },
    {
        icon: Users,
        title: "Marketplace Público",
        desc: "Suas rifas aparecem no marketplace da plataforma, alcançando mais compradores.",
    },
];

const steps = [
    { num: "01", title: "Crie sua conta", desc: "Cadastre-se gratuitamente como vendedor." },
    { num: "02", title: "Configure sua rifa", desc: "Defina nome, preço, quantidade e imagem do prêmio." },
    { num: "03", title: "Compartilhe o link", desc: "Divulgue nas redes sociais e atraia compradores." },
    { num: "04", title: "Acompanhe e lucre", desc: "Monitore vendas em tempo real e receba seus pagamentos." },
];

export default function SellerLandingPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />

            {/* Hero */}
            <section className="relative py-20 lg:py-32 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-purple-500/10" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(99,102,241,0.08),transparent_60%)]" />

                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center space-y-8">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
                        <Sparkles className="w-4 h-4" />
                        Plataforma profissional de rifas
                    </div>

                    <h1 className="text-4xl lg:text-6xl font-bold font-[family-name:var(--font-display)] leading-tight">
                        Transforme suas{" "}
                        <span className="bg-gradient-to-r from-primary via-purple-400 to-pink-400 bg-clip-text text-transparent">
                            rifas em lucro
                        </span>
                    </h1>

                    <p className="text-lg lg:text-xl text-foreground/50 max-w-2xl mx-auto">
                        Crie, gerencie e venda rifas online com a plataforma mais{" "}
                        moderna do Brasil. Dashboard completo, pagamento seguro e{" "}
                        analytics em tempo real.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <Link
                            href="/register"
                            className="btn-primary px-8 py-3.5 text-lg flex items-center gap-2"
                        >
                            Criar Conta Grátis
                            <ArrowRight className="w-5 h-5" />
                        </Link>
                        <Link
                            href="/login"
                            className="px-8 py-3.5 text-lg border border-border rounded-xl hover:bg-white/5 transition-colors text-foreground/60 hover:text-foreground"
                        >
                            Já tenho conta
                        </Link>
                    </div>

                    <div className="flex items-center justify-center gap-6 pt-4 text-sm text-foreground/40">
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Grátis para começar
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Sem mensalidade
                        </span>
                        <span className="flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Suporte 24/7
                        </span>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section className="py-20 border-t border-border">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold font-[family-name:var(--font-display)]">
                            Tudo que você precisa para{" "}
                            <span className="text-primary">vender rifas</span>
                        </h2>
                        <p className="mt-4 text-foreground/50 max-w-xl mx-auto">
                            Ferramentas profissionais para maximizar suas vendas
                        </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((f, i) => (
                            <div
                                key={i}
                                className="glass-card p-6 space-y-4 hover:border-primary/20 transition-all group"
                            >
                                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center group-hover:from-primary/30 group-hover:to-purple-500/30 transition-all">
                                    <f.icon className="w-5 h-5 text-primary" />
                                </div>
                                <h3 className="text-lg font-bold">{f.title}</h3>
                                <p className="text-sm text-foreground/50 leading-relaxed">{f.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Steps */}
            <section className="py-20 bg-gradient-to-b from-transparent to-primary/5">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h2 className="text-3xl font-bold font-[family-name:var(--font-display)] text-center mb-16">
                        Como funciona?
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                        {steps.map((s, i) => (
                            <div key={i} className="flex gap-4">
                                <div className="flex-shrink-0 w-12 h-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center font-bold text-primary font-[family-name:var(--font-mono)]">
                                    {s.num}
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg mb-1">{s.title}</h3>
                                    <p className="text-sm text-foreground/50">{s.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="py-20 border-t border-border">
                <div className="max-w-3xl mx-auto px-4 text-center space-y-8">
                    <h2 className="text-3xl lg:text-4xl font-bold font-[family-name:var(--font-display)]">
                        Pronto para{" "}
                        <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                            começar?
                        </span>
                    </h2>
                    <p className="text-foreground/50 text-lg">
                        Junte-se a centenas de vendedores que já estão lucrando com suas rifas online.
                    </p>
                    <Link
                        href="/register"
                        className="btn-primary inline-flex items-center gap-2 px-10 py-4 text-lg"
                    >
                        <Rocket className="w-5 h-5" />
                        Criar Conta Gratuita
                    </Link>
                </div>
            </section>

            <Footer />
        </div>
    );
}

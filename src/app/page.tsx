import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { prisma } from "@/lib/prisma";
import {
  Ticket,
  Users,
  TrendingUp,
  Search,
  ArrowRight,
  Star,
} from "lucide-react";

export const dynamic = "force-dynamic";

async function getMarketplaceData() {
  const raffles = await prisma.raffle.findMany({
    where: { status: "ACTIVE" },
    include: {
      owner: { select: { name: true } },
      _count: { select: { numbers: { where: { status: "SOLD" } } } },
    },
    orderBy: { createdAt: "desc" },
  });

  return raffles.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    description: r.description.slice(0, 120) + (r.description.length > 120 ? "..." : ""),
    images: JSON.parse(r.images || "[]") as string[],
    pricePerNumber: r.pricePerNumber,
    totalNumbers: r.totalNumbers,
    soldCount: r._count.numbers,
    ownerName: r.owner.name,
    createdAt: r.createdAt,
  }));
}

export default async function MarketplacePage() {
  const raffles = await getMarketplaceData();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* Hero */}
      <section className="relative py-16 lg:py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-purple-500/5" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm">
              <Star className="w-4 h-4" />
              Plataforma #1 de Rifas Online
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold font-[family-name:var(--font-display)] leading-tight">
              Encontre sua{" "}
              <span className="bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent">
                sorte
              </span>
            </h1>
            <p className="text-lg text-foreground/50">
              Descubra rifas incríveis de vendedores verificados.
              Compre seus números e concorra a prêmios exclusivos.
            </p>
          </div>

          {/* Stats */}
          <div className="flex justify-center gap-8 mt-10">
            <div className="text-center">
              <p className="text-2xl font-bold text-primary font-[family-name:var(--font-mono)]">{raffles.length}</p>
              <p className="text-xs text-foreground/40">Rifas Ativas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-emerald-400 font-[family-name:var(--font-mono)]">
                {raffles.reduce((s, r) => s + r.soldCount, 0)}
              </p>
              <p className="text-xs text-foreground/40">Números Vendidos</p>
            </div>
          </div>
        </div>
      </section>

      {/* Raffles Grid */}
      <section className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full">
        {raffles.length === 0 ? (
          <div className="text-center py-20 glass-card">
            <Ticket className="w-12 h-12 text-foreground/20 mx-auto mb-4" />
            <h3 className="text-lg font-bold mb-2">Nenhuma rifa ativa no momento</h3>
            <p className="text-foreground/40 text-sm">Volte em breve para novas oportunidades!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {raffles.map((r) => {
              const progress = (r.soldCount / r.totalNumbers) * 100;
              const image = r.images[0];
              return (
                <Link
                  key={r.id}
                  href={`/rifa/${r.slug}`}
                  className="glass-card overflow-hidden group hover:border-primary/30 transition-all hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="h-48 bg-gradient-to-br from-primary/20 to-purple-500/20 relative overflow-hidden">
                    {image ? (
                      <img
                        src={image}
                        alt={r.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Ticket className="w-12 h-12 text-primary/30" />
                      </div>
                    )}
                    <div className="absolute top-3 right-3 px-2 py-1 rounded-lg bg-black/60 backdrop-blur text-xs font-bold text-primary font-[family-name:var(--font-mono)]">
                      R$ {r.pricePerNumber.toFixed(2)}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5 space-y-3">
                    <div>
                      <h3 className="font-bold text-lg group-hover:text-primary transition-colors line-clamp-1">
                        {r.title}
                      </h3>
                      <p className="text-xs text-foreground/40 mt-1">
                        por {r.ownerName}
                      </p>
                    </div>

                    <p className="text-sm text-foreground/50 line-clamp-2">
                      {r.description}
                    </p>

                    {/* Progress */}
                    <div>
                      <div className="flex justify-between text-xs text-foreground/40 mb-1.5">
                        <span>{r.soldCount} vendidos</span>
                        <span>{r.totalNumbers} total</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-primary to-purple-500 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-xs text-foreground/30">
                        {Math.round(progress)}% vendido
                      </span>
                      <span className="text-xs text-primary flex items-center gap-1 group-hover:gap-2 transition-all">
                        Participar <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* CTA for sellers */}
      <section className="border-t border-border bg-gradient-to-r from-primary/5 to-purple-500/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center space-y-6">
          <h2 className="text-2xl lg:text-3xl font-bold font-[family-name:var(--font-display)]">
            Quer vender suas próprias rifas?
          </h2>
          <p className="text-foreground/50 max-w-xl mx-auto">
            Crie sua conta gratuita e comece a vender em minutos.
            Analytics completo, pagamento seguro e suporte 24/7.
          </p>
          <Link
            href="/vender"
            className="btn-primary inline-flex items-center gap-2 px-8 py-3"
          >
            <TrendingUp className="w-4 h-4" />
            Comece a Vender
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}

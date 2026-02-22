"use client";

import { useEffect, useRef } from "react";
import { MousePointerClick, CreditCard, PartyPopper } from "lucide-react";

const steps = [
    {
        icon: MousePointerClick,
        title: "Escolha seus números",
        description: "Selecione quantos números quiser no grid. Cada número é uma chance de ganhar!",
        color: "text-primary",
        bgColor: "bg-primary/10",
        borderColor: "border-primary/20",
    },
    {
        icon: CreditCard,
        title: "Finalize a compra",
        description: "Preencha seus dados e confirme. Seus números ficam reservados por 5 minutos.",
        color: "text-secondary",
        bgColor: "bg-secondary/10",
        borderColor: "border-secondary/20",
    },
    {
        icon: PartyPopper,
        title: "Aguarde o sorteio",
        description: "O sorteio acontece ao vivo quando todos os números forem vendidos!",
        color: "text-yellow-400",
        bgColor: "bg-yellow-400/10",
        borderColor: "border-yellow-400/20",
    },
];

export default function HowItWorks() {
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        const animate = async () => {
            const { gsap } = await import("gsap");
            const { ScrollTrigger } = await import("gsap/ScrollTrigger");
            gsap.registerPlugin(ScrollTrigger);

            if (!sectionRef.current) return;

            gsap.fromTo(
                sectionRef.current.querySelectorAll(".step-card"),
                { opacity: 0, y: 40 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    stagger: 0.2,
                    ease: "power3.out",
                    scrollTrigger: {
                        trigger: sectionRef.current,
                        start: "top 80%",
                    },
                }
            );
        };
        animate();
    }, []);

    return (
        <section
            ref={sectionRef}
            id="regras"
            className="py-16 lg:py-24 bg-white/[0.02] border-y border-border"
        >
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-3xl lg:text-4xl font-bold font-[family-name:var(--font-display)] mb-3">
                        Como <span className="gradient-text">Funciona</span>
                    </h2>
                    <p className="text-foreground/50 max-w-lg mx-auto">
                        Participar é simples, rápido e seguro. Apenas 3 passos.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-6">
                    {steps.map((step, index) => (
                        <div
                            key={index}
                            className={`step-card opacity-0 glass-card p-6 text-center hover:scale-[1.02] transition-transform duration-300 border ${step.borderColor}`}
                        >
                            <div
                                className={`w-14 h-14 rounded-2xl ${step.bgColor} flex items-center justify-center mx-auto mb-5`}
                            >
                                <step.icon className={`w-7 h-7 ${step.color}`} />
                            </div>
                            <span className="text-xs text-foreground/30 font-mono mb-2 block">
                                PASSO {index + 1}
                            </span>
                            <h3 className="text-lg font-bold mb-2 font-[family-name:var(--font-display)]">
                                {step.title}
                            </h3>
                            <p className="text-sm text-foreground/50 leading-relaxed">
                                {step.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

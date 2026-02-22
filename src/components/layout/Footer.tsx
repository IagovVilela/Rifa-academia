import { Ticket, Heart } from "lucide-react";

export default function Footer() {
    return (
        <footer className="py-10 border-t border-border">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                            <Ticket className="w-4 h-4 text-background" />
                        </div>
                        <span className="text-sm font-bold font-[family-name:var(--font-display)] gradient-text">
                            RifaPro
                        </span>
                    </div>

                    {/* Links */}
                    <div className="flex items-center gap-6 text-xs text-foreground/30">
                        <a href="#" className="hover:text-foreground/60 transition-colors">
                            Termos de Uso
                        </a>
                        <a href="#" className="hover:text-foreground/60 transition-colors">
                            Política de Privacidade
                        </a>
                        <a href="#" className="hover:text-foreground/60 transition-colors">
                            Contato
                        </a>
                    </div>

                    {/* Copyright */}
                    <div className="flex items-center gap-1 text-xs text-foreground/20">
                        <span>Feito com</span>
                        <Heart className="w-3 h-3 text-danger fill-danger" />
                        <span>
                            © {new Date().getFullYear()} RifaPro
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
}

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createToken, setAuthCookie } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { error: "Email e senha são obrigatórios" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            return NextResponse.json(
                { error: "Email ou senha incorretos" },
                { status: 401 }
            );
        }

        const valid = verifyPassword(password, user.password);
        if (!valid) {
            return NextResponse.json(
                { error: "Email ou senha incorretos" },
                { status: 401 }
            );
        }

        const token = createToken({
            userId: user.id,
            email: user.email,
            role: user.role,
            name: user.name,
        });

        await setAuthCookie(token);

        return NextResponse.json({
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
        });
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

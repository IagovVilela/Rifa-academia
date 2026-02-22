import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, createToken, setAuthCookie } from "@/lib/auth";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { name, email, password, role } = body;

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "Nome, email e senha são obrigatórios" },
                { status: 400 }
            );
        }

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return NextResponse.json(
                { error: "Email já cadastrado" },
                { status: 409 }
            );
        }

        const user = await prisma.user.create({
            data: {
                name,
                email,
                password: hashPassword(password),
                role: role === "SELLER" ? "SELLER" : "BUYER",
            },
        });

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
        console.error("Register error:", error);
        return NextResponse.json({ error: "Erro interno" }, { status: 500 });
    }
}

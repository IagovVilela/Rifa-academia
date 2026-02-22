import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// PUT /api/admin/users/[id] — update user status (suspend/activate)
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAdmin();
    } catch {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, role } = body;

    const updateData: Record<string, string> = {};
    if (status && ["ACTIVE", "SUSPENDED"].includes(status)) {
        updateData.status = status;
    }
    if (role && ["BUYER", "SELLER", "ADMIN"].includes(role)) {
        updateData.role = role;
    }

    if (Object.keys(updateData).length === 0) {
        return NextResponse.json({ error: "Nenhum dado para atualizar" }, { status: 400 });
    }

    const user = await prisma.user.update({
        where: { id },
        data: updateData,
        select: { id: true, name: true, email: true, role: true, status: true },
    });

    return NextResponse.json({ user });
}

// DELETE /api/admin/users/[id] — delete user
export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await requireAdmin();
    } catch {
        return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }

    const { id } = await params;

    await prisma.user.delete({ where: { id } });

    return NextResponse.json({ success: true });
}

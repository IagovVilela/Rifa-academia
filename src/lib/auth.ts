import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "fallback-secret";
const TOKEN_COOKIE = "rifa-token";

// ─── Password Hashing ────────────────────────────────────────────

export function hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
    const [salt, hash] = stored.split(":");
    const hashBuffer = Buffer.from(hash, "hex");
    const newHash = scryptSync(password, salt, 64);
    return timingSafeEqual(hashBuffer, newHash);
}

// ─── JWT (Simple Implementation using base64 + HMAC) ─────────────

interface TokenPayload {
    userId: string;
    email: string;
    role: string;
    name: string;
}

function base64url(str: string): string {
    return Buffer.from(str)
        .toString("base64")
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
}

function base64urlDecode(str: string): string {
    str = str.replace(/-/g, "+").replace(/_/g, "/");
    while (str.length % 4) str += "=";
    return Buffer.from(str, "base64").toString();
}

function hmacSign(data: string): string {
    const { createHmac } = require("crypto");
    return createHmac("sha256", JWT_SECRET).update(data).digest("base64url");
}

export function createToken(payload: TokenPayload): string {
    const header = base64url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const body = base64url(
        JSON.stringify({ ...payload, exp: Date.now() + 7 * 24 * 60 * 60 * 1000 })
    );
    const signature = hmacSign(`${header}.${body}`);
    return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
    try {
        const [header, body, signature] = token.split(".");
        const expectedSig = hmacSign(`${header}.${body}`);
        if (signature !== expectedSig) return null;

        const payload = JSON.parse(base64urlDecode(body));
        if (payload.exp < Date.now()) return null;

        return {
            userId: payload.userId,
            email: payload.email,
            role: payload.role,
            name: payload.name,
        };
    } catch {
        return null;
    }
}

// ─── Cookie Helpers ──────────────────────────────────────────────

export async function setAuthCookie(token: string) {
    const cookieStore = await cookies();
    cookieStore.set(TOKEN_COOKIE, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60, // 7 days
        path: "/",
    });
}

export async function getAuthCookie(): Promise<string | undefined> {
    const cookieStore = await cookies();
    return cookieStore.get(TOKEN_COOKIE)?.value;
}

export async function clearAuthCookie() {
    const cookieStore = await cookies();
    cookieStore.delete(TOKEN_COOKIE);
}

export async function getCurrentUser(): Promise<TokenPayload | null> {
    const token = await getAuthCookie();
    if (!token) return null;
    return verifyToken(token);
}

export async function requireAdmin(): Promise<TokenPayload> {
    const user = await getCurrentUser();
    if (!user || user.role !== "ADMIN") {
        throw new Error("UNAUTHORIZED");
    }
    return user;
}

export async function requireSeller(): Promise<TokenPayload> {
    const user = await getCurrentUser();
    if (!user || user.role !== "SELLER") {
        throw new Error("UNAUTHORIZED");
    }
    return user;
}

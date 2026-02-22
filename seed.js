// seed.js — Creates tables and seeds database (PostgreSQL / Neon)
const { Client } = require("pg");
const crypto = require("crypto");

async function main() {
    const connectionString = process.env.DATABASE_URL ||
        "postgresql://neondb_owner:npg_IiW3TnGuX4eN@ep-orange-feather-aciz6q40-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require";

    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();
    console.log("🔗 Connected to PostgreSQL");

    // ──── Create tables ────
    console.log("📦 Creating tables...");

    await client.query(`
        CREATE TABLE IF NOT EXISTS "User" (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL DEFAULT 'BUYER',
            status TEXT NOT NULL DEFAULT 'ACTIVE',
            "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );

        CREATE TABLE IF NOT EXISTS "Raffle" (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            slug TEXT UNIQUE NOT NULL,
            "pricePerNumber" DOUBLE PRECISION NOT NULL,
            "totalNumbers" INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'DRAFT',
            images TEXT NOT NULL DEFAULT '[]',
            "commissionRate" DOUBLE PRECISION NOT NULL DEFAULT 10,
            "drawnNumber" INTEGER,
            "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "ownerId" TEXT NOT NULL REFERENCES "User"(id)
        );

        CREATE TABLE IF NOT EXISTS "Order" (
            id TEXT PRIMARY KEY,
            "buyerName" TEXT NOT NULL,
            "buyerPhone" TEXT NOT NULL,
            "totalAmount" DOUBLE PRECISION NOT NULL,
            "platformFee" DOUBLE PRECISION NOT NULL DEFAULT 0,
            status TEXT NOT NULL DEFAULT 'PENDING',
            "paymentMethod" TEXT,
            "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "raffleId" TEXT NOT NULL REFERENCES "Raffle"(id) ON DELETE CASCADE,
            "buyerId" TEXT REFERENCES "User"(id)
        );

        CREATE TABLE IF NOT EXISTS "RaffleNumber" (
            id TEXT PRIMARY KEY,
            number INTEGER NOT NULL,
            status TEXT NOT NULL DEFAULT 'AVAILABLE',
            "reservedUntil" TIMESTAMPTZ,
            "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            "raffleId" TEXT NOT NULL REFERENCES "Raffle"(id) ON DELETE CASCADE,
            "buyerId" TEXT REFERENCES "User"(id),
            "orderId" TEXT REFERENCES "Order"(id),
            UNIQUE("raffleId", number)
        );

        CREATE INDEX IF NOT EXISTS idx_raffle_owner ON "Raffle"("ownerId");
        CREATE INDEX IF NOT EXISTS idx_raffle_slug ON "Raffle"(slug);
        CREATE INDEX IF NOT EXISTS idx_raffle_status ON "Raffle"(status);
        CREATE INDEX IF NOT EXISTS idx_number_raffle_status ON "RaffleNumber"("raffleId", status);
        CREATE INDEX IF NOT EXISTS idx_number_reserved ON "RaffleNumber"("reservedUntil");
        CREATE INDEX IF NOT EXISTS idx_order_raffle ON "Order"("raffleId");
        CREATE INDEX IF NOT EXISTS idx_order_buyer ON "Order"("buyerId");
        CREATE INDEX IF NOT EXISTS idx_order_status ON "Order"(status);
    `);

    console.log("✅ Tables created");

    // ──── Seed data ────
    console.log("🌱 Seeding data...");

    // Hash password
    const hashPassword = (pwd) => {
        const salt = crypto.randomBytes(16).toString("hex");
        const hash = crypto.scryptSync(pwd, salt, 64).toString("hex");
        return salt + ":" + hash;
    };

    const now = new Date().toISOString();
    const adminId = "cladmin" + Date.now().toString(36);
    const sellerId = "clseller" + Date.now().toString(36);
    const buyerId = "clbuyer" + Date.now().toString(36);
    const raffleId = "clraffle" + Date.now().toString(36);

    // ADMIN
    await client.query(
        `INSERT INTO "User" (id, name, email, password, role, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
         ON CONFLICT (email) DO NOTHING`,
        [adminId, "Admin RifaPro", "admin@rifapro.com", hashPassword("admin123"), "ADMIN", "ACTIVE", now]
    );

    // SELLER
    await client.query(
        `INSERT INTO "User" (id, name, email, password, role, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
         ON CONFLICT (email) DO NOTHING`,
        [sellerId, "Vendedor Demo", "vendedor@rifapro.com", hashPassword("123456"), "SELLER", "ACTIVE", now]
    );

    // BUYER
    await client.query(
        `INSERT INTO "User" (id, name, email, password, role, status, "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $7)
         ON CONFLICT (email) DO NOTHING`,
        [buyerId, "Comprador Demo", "comprador@rifapro.com", hashPassword("123456"), "BUYER", "ACTIVE", now]
    );

    // Get actual seller ID
    const sellerRes = await client.query(`SELECT id FROM "User" WHERE email = 'vendedor@rifapro.com'`);
    const actualSellerId = sellerRes.rows[0]?.id || sellerId;

    // BUYER ID
    const buyerRes = await client.query(`SELECT id FROM "User" WHERE email = 'comprador@rifapro.com'`);
    const actualBuyerId = buyerRes.rows[0]?.id || buyerId;

    // Force clean and recreate demo raffle
    console.log("🧹 Cleaning old demo raffle data...");
    await client.query(`DELETE FROM "Raffle" WHERE slug = 'iphone-16-pro-max'`);

    // Create Raffle 1
    console.log("🎁 Creating fresh demo raffle...");
    await client.query(
        `INSERT INTO "Raffle" (id, title, description, slug, "pricePerNumber", "totalNumbers", status, images, "commissionRate", "ownerId", "createdAt", "updatedAt")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $11)`,
        [
            raffleId,
            "iPhone 16 Pro Max 256GB",
            "Concorra a um iPhone 16 Pro Max 256GB Titânio Natural! Aparelho lacrado.",
            "iphone-16-pro-max",
            2.5,
            200,
            "ACTIVE",
            '["https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80"]',
            10,
            actualSellerId,
            now,
        ]
    );

    // Create 200 numbers for Raffle 1
    const numberParams = [];
    const numberValues = [];
    for (let i = 1; i <= 200; i++) {
        const numId = "clnum" + i.toString().padStart(3, "0") + i + Date.now().toString(36);
        let status = "AVAILABLE";
        if (i <= 50) status = "SOLD";
        else if (i >= 190) status = "RESERVED";

        const idx = (i - 1) * 4;
        numberValues.push(`($${idx + 1}, $${idx + 2}, $${idx + 3}, $${idx + 4}, NOW())`);
        numberParams.push(numId, i, status, raffleId);
    }
    await client.query(
        `INSERT INTO "RaffleNumber" (id, number, status, "raffleId", "createdAt") VALUES ${numberValues.join(", ")}`,
        numberParams
    );

    // Create demo Orders distributed over 30 days
    console.log("🛒 Creating 15 demo orders across 30 days...");
    for (let j = 0; j < 15; j++) {
        const oId = "clorder" + j + Date.now().toString(36);
        const oDate = new Date();
        oDate.setDate(oDate.getDate() - (Math.random() * 28)); // Distribute in last 28 days
        const amount = 3 * 2.5; // 3 numbers each
        const pFee = amount * 0.1;

        await client.query(
            `INSERT INTO "Order" (id, "buyerName", "buyerPhone", "totalAmount", "platformFee", status, "raffleId", "buyerId", "createdAt", "updatedAt")
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $9)`,
            [oId, "Comprador Demo " + (j + 1), "1199999999" + j, amount, pFee, "PAID", raffleId, actualBuyerId, oDate.toISOString()]
        );

        // Link numbers to this order
        const startNum = (j * 3) + 1;
        const endNum = startNum + 2;
        await client.query(
            `UPDATE "RaffleNumber" SET "orderId" = $1, "buyerId" = $2 WHERE "raffleId" = $3 AND number BETWEEN $4 AND $5`,
            [oId, actualBuyerId, raffleId, startNum, endNum]
        );
    }
    console.log("✅ Created numbers and 15 legacy orders");

    console.log("");
    console.log("✅ Seed complete!");
    console.log("   👑 Admin:    admin@rifapro.com / admin123");
    console.log("   🏪 Seller:   vendedor@rifapro.com / 123456");

    await client.end();
}

main().catch((err) => {
    console.error("❌ Seed error:", err);
    process.exit(1);
});

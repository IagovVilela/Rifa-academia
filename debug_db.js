const { Client } = require("pg");

async function debug() {
    const connectionString = process.env.DATABASE_URL ||
        "postgresql://neondb_owner:npg_IiW3TnGuX4eN@ep-orange-feather-aciz6q40-pooler.sa-east-1.aws.neon.tech/neondb?sslmode=require";

    const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } });
    await client.connect();

    try {
        console.log("🔍 Checking database state via PG...");

        const countRes = await client.query(`SELECT count(*)::int as count FROM "Order" WHERE status = 'PAID'`);
        console.log(`Total PAID orders: ${countRes.rows[0].count}`);

        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const recentRes = await client.query(
            `SELECT id, "createdAt", "totalAmount" FROM "Order" WHERE status = 'PAID' AND "createdAt" >= $1`,
            [thirtyDaysAgo.toISOString()]
        );

        console.log(`PAID orders in last 30 days: ${recentRes.rows.length}`);
        if (recentRes.rows.length > 0) {
            console.log("Sample order:", recentRes.rows[0]);
        }

        const raffleRes = await client.query(`SELECT id, title, status FROM "Raffle"`);
        console.log(`Total raffles: ${raffleRes.rows.length}`);

    } catch (e) {
        console.error("Debug error:", e);
    } finally {
        await client.end();
    }
}

debug();

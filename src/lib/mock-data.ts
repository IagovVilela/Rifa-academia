import type { RaffleData, RaffleNumberData } from "@/lib/types";

// Mock raffle data for demonstration
export const MOCK_RAFFLE: RaffleData = {
    id: "raffle-001",
    title: "iPhone 16 Pro Max",
    description:
        "Concorra a um iPhone 16 Pro Max 256GB na cor Titânio Natural! Rifa 100% transparente e confiável. O sorteio será realizado ao vivo assim que todos os números forem vendidos.",
    slug: "iphone-16-pro-max",
    pricePerNumber: 2.5,
    totalNumbers: 200,
    soldCount: 47,
    reservedCount: 5,
    status: "ACTIVE",
    images: [
        "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&q=80",
    ],
    ownerName: "Lucas Silva",
    startsAt: "2026-02-01T00:00:00Z",
    endsAt: "2026-03-01T00:00:00Z",
};

// Generate mock numbers with some pre-sold and pre-reserved
export function generateMockNumbers(total: number): RaffleNumberData[] {
    const numbers: RaffleNumberData[] = [];

    // Pre-define some sold and reserved numbers for realism
    const soldNumbers = new Set([
        3, 7, 12, 18, 25, 31, 33, 42, 50, 55, 61, 67, 72, 77, 80, 85, 88, 91, 95,
        99, 100, 105, 110, 115, 120, 123, 127, 130, 135, 138, 140, 142, 145, 148,
        150, 153, 155, 158, 160, 163, 165, 168, 170, 173, 175, 178, 180,
    ]);

    const reservedNumbers = new Set([5, 14, 28, 53, 108]);

    for (let i = 1; i <= total; i++) {
        let status: RaffleNumberData["status"] = "AVAILABLE";
        if (soldNumbers.has(i)) status = "SOLD";
        else if (reservedNumbers.has(i)) status = "RESERVED";

        numbers.push({ number: i, status });
    }

    return numbers;
}

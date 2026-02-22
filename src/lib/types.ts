// Types for the Raffle application
export type NumberStatus = "AVAILABLE" | "RESERVED" | "SOLD" | "SELECTED";

export interface RaffleData {
    id: string;
    title: string;
    description: string;
    slug: string;
    pricePerNumber: number;
    totalNumbers: number;
    soldCount: number;
    reservedCount: number;
    status: "DRAFT" | "ACTIVE" | "PAUSED" | "CLOSED" | "DRAWN";
    images: string[];
    ownerName: string;
    startsAt: string;
    endsAt: string;
}

export interface RaffleNumberData {
    number: number;
    status: NumberStatus;
}

export interface CartItem {
    number: number;
}

export interface OrderPayload {
    raffleId: string;
    numbers: number[];
    buyerName: string;
    buyerPhone: string;
}

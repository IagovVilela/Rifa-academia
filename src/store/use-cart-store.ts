import { create } from "zustand";
import type { RaffleNumberData, NumberStatus } from "@/lib/types";

interface CartState {
    selectedNumbers: number[];
    numbersMap: Map<number, NumberStatus>;

    // Actions
    toggleNumber: (num: number) => void;
    removeNumber: (num: number) => void;
    clearSelection: () => void;
    setNumbersMap: (numbers: RaffleNumberData[]) => void;
    updateNumberStatus: (num: number, status: NumberStatus) => void;
    updateBulkStatus: (updates: { number: number; status: NumberStatus }[]) => void;
}

export const useCartStore = create<CartState>((set, get) => ({
    selectedNumbers: [],
    numbersMap: new Map(),

    toggleNumber: (num: number) => {
        const { numbersMap, selectedNumbers } = get();
        const currentStatus = numbersMap.get(num);

        if (currentStatus === "RESERVED" || currentStatus === "SOLD") return;

        if (selectedNumbers.includes(num)) {
            // Deselect
            set({
                selectedNumbers: selectedNumbers.filter((n) => n !== num),
                numbersMap: new Map(numbersMap).set(num, "AVAILABLE"),
            });
        } else {
            // Select
            set({
                selectedNumbers: [...selectedNumbers, num].sort((a, b) => a - b),
                numbersMap: new Map(numbersMap).set(num, "SELECTED"),
            });
        }
    },

    removeNumber: (num: number) => {
        const { selectedNumbers, numbersMap } = get();
        set({
            selectedNumbers: selectedNumbers.filter((n) => n !== num),
            numbersMap: new Map(numbersMap).set(num, "AVAILABLE"),
        });
    },

    clearSelection: () => {
        const { numbersMap, selectedNumbers } = get();
        const newMap = new Map(numbersMap);
        selectedNumbers.forEach((n) => newMap.set(n, "AVAILABLE"));
        set({ selectedNumbers: [], numbersMap: newMap });
    },

    setNumbersMap: (numbers: RaffleNumberData[]) => {
        const map = new Map<number, NumberStatus>();
        numbers.forEach((n) => map.set(n.number, n.status));
        set({ numbersMap: map, selectedNumbers: [] });
    },

    updateNumberStatus: (num: number, status: NumberStatus) => {
        const { numbersMap, selectedNumbers } = get();
        const newMap = new Map(numbersMap);
        newMap.set(num, status);
        // If a selected number becomes sold/reserved by another user, remove it from selection
        let newSelected = selectedNumbers;
        if (
            (status === "SOLD" || status === "RESERVED") &&
            selectedNumbers.includes(num)
        ) {
            newSelected = selectedNumbers.filter((n) => n !== num);
        }
        set({ numbersMap: newMap, selectedNumbers: newSelected });
    },

    updateBulkStatus: (updates) => {
        const { numbersMap, selectedNumbers } = get();
        const newMap = new Map(numbersMap);
        let newSelected = [...selectedNumbers];
        updates.forEach(({ number: num, status }) => {
            newMap.set(num, status);
            if (
                (status === "SOLD" || status === "RESERVED") &&
                newSelected.includes(num)
            ) {
                newSelected = newSelected.filter((n) => n !== num);
            }
        });
        set({ numbersMap: newMap, selectedNumbers: newSelected });
    },
}));

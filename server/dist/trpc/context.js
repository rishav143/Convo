import { PrismaClient } from "../../generated/prisma";
let prismaSingleton = null;
export function getPrisma() {
    if (!prismaSingleton) {
        prismaSingleton = new PrismaClient();
    }
    return prismaSingleton;
}
export async function createContext() {
    return {
        prisma: getPrisma(),
        userId: null,
    };
}

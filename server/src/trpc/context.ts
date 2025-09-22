import { PrismaClient } from "../../generated/prisma";

export type TrpcContext = {
	prisma: PrismaClient;
	userId?: string | null;
};

let prismaSingleton: PrismaClient | null = null;

export function getPrisma(): PrismaClient {
	if (!prismaSingleton) {
		prismaSingleton = new PrismaClient();
	}
	return prismaSingleton;
}

export async function createContext(): Promise<TrpcContext> {
	return {
		prisma: getPrisma(),
		userId: null,
	};
}

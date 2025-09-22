import { initTRPC } from "@trpc/server";
import { z } from "zod";
import type { TrpcContext } from "./context";

const t = initTRPC.context<TrpcContext>().create();
export const router = t.router;
export const publicProcedure = t.procedure;

export const appRouter = router({
	health: publicProcedure.query(() => ({ ok: true })),
});

export type AppRouter = typeof appRouter;

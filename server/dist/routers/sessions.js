import { router, publicProcedure } from "../trpc/router";
import { z } from "zod";
export const sessionsRouter = router({
    list: publicProcedure
        .input(z.object({ userId: z.string().optional(), cursor: z.string().optional(), limit: z.number().min(1).max(50).default(20) }))
        .query(async ({ ctx, input }) => {
        const { userId, cursor, limit } = input;
        const sessions = await ctx.prisma.chatSession.findMany({
            where: { userId: userId ?? undefined },
            orderBy: { createdAt: "desc" },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            select: { id: true, title: true, createdAt: true, updatedAt: true },
        });
        let nextCursor = undefined;
        if (sessions.length > limit) {
            const next = sessions.pop();
            nextCursor = next?.id;
        }
        return { items: sessions, nextCursor };
    }),
    create: publicProcedure
        .input(z.object({ title: z.string().min(1), userId: z.string().optional() }))
        .mutation(async ({ ctx, input }) => {
        const session = await ctx.prisma.chatSession.create({
            data: { title: input.title, userId: input.userId },
            select: { id: true, title: true, createdAt: true },
        });
        return session;
    }),
    get: publicProcedure
        .input(z.object({ id: z.string() }))
        .query(async ({ ctx, input }) => {
        return ctx.prisma.chatSession.findUnique({
            where: { id: input.id },
            select: { id: true, title: true, createdAt: true, updatedAt: true },
        });
    }),
});

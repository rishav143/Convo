import { router, publicProcedure } from "../trpc/router";
import { z } from "zod";
import OpenAI from "openai";
export const messagesRouter = router({
    list: publicProcedure
        .input(z.object({ sessionId: z.string(), cursor: z.string().optional(), limit: z.number().min(1).max(50).default(50) }))
        .query(async ({ ctx, input }) => {
        const { sessionId, cursor, limit } = input;
        const messages = await ctx.prisma.message.findMany({
            where: { sessionId },
            orderBy: { createdAt: "asc" },
            take: limit + 1,
            cursor: cursor ? { id: cursor } : undefined,
            select: { id: true, role: true, content: true, createdAt: true },
        });
        let nextCursor = undefined;
        if (messages.length > limit) {
            const next = messages.pop();
            nextCursor = next?.id;
        }
        return { items: messages, nextCursor };
    }),
    send: publicProcedure
        .input(z.object({ sessionId: z.string(), content: z.string().min(1) }))
        .mutation(async ({ ctx, input }) => {
        const userMessage = await ctx.prisma.message.create({
            data: { sessionId: input.sessionId, role: "user", content: input.content },
            select: { id: true, role: true, content: true, createdAt: true },
        });
        const historyDb = await ctx.prisma.message.findMany({
            where: { sessionId: input.sessionId },
            orderBy: { createdAt: "asc" },
            select: { role: true, content: true },
        });
        const systemPrompt = "You are an expert career counselor. Give actionable, empathetic, and concise guidance with concrete next steps. Ask clarifying questions when needed.";
        const history = historyDb.map((m) => ({ role: m.role, content: m.content }));
        let aiText = "";
        if (process.env.OPENAI_API_KEY) {
            const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
            const completion = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemPrompt },
                    ...history,
                ],
                temperature: 0.7,
            });
            aiText = completion.choices[0]?.message?.content ?? "";
        }
        else {
            // Fallback for local development without an API key
            aiText = `Dev mode reply (no OPENAI_API_KEY set). You said: "${input.content}"\n\nTip: Set OPENAI_API_KEY in server/.env for real AI responses.`;
        }
        const aiMessage = await ctx.prisma.message.create({
            data: { sessionId: input.sessionId, role: "assistant", content: aiText },
            select: { id: true, role: true, content: true, createdAt: true },
        });
        return { user: userMessage, assistant: aiMessage };
    }),
});

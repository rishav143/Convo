import express from "express";
import cors from "cors";
import * as trpcExpress from "@trpc/server/adapters/express";
import { createContext } from "./trpc/context";
import { router, appRouter } from "./trpc/router";
import { sessionsRouter } from "./routers/sessions";
import { messagesRouter } from "./routers/messages";

const api = router({
	sessions: sessionsRouter,
	messages: messagesRouter,
	...appRouter._def.record,
});

export type ApiRouter = typeof api;

const app = express();
app.use(cors());
app.use(express.json());

app.use(
	"/trpc",
	trpcExpress.createExpressMiddleware({
		router: api,
		createContext,
	}),
);

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
	console.log(`tRPC API server listening on http://localhost:${port}`);
});

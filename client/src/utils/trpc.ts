import { createTRPCReact } from "@trpc/react-query";
import type { ApiRouter } from "../../../server/src/index";

export const trpc = createTRPCReact<ApiRouter>();

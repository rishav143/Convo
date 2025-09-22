/// <reference types="node" />

declare namespace NodeJS {
	interface ProcessEnv {
		DATABASE_URL: string;
		OPENAI_API_KEY?: string;
		TOGETHER_API_KEY?: string;
		PORT?: string;
	}
}

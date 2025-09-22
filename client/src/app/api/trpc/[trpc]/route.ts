import { NextRequest } from "next/server";

const target = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/trpc";

export async function GET(req: NextRequest) {
	const url = new URL(req.url);
	const proxyUrl = `${target}?${url.searchParams.toString()}`;
	const res = await fetch(proxyUrl, { headers: { "content-type": req.headers.get("content-type") ?? "application/json" } });
	return new Response(res.body, { status: res.status, headers: res.headers });
}

export async function POST(req: NextRequest) {
	const url = new URL(req.url);
	const proxyUrl = `${target}?${url.searchParams.toString()}`;
	const res = await fetch(proxyUrl, { method: "POST", body: await req.text(), headers: { "content-type": req.headers.get("content-type") ?? "application/json" } });
	return new Response(res.body, { status: res.status, headers: res.headers });
}

"use client";

import { trpc } from "../utils/trpc";
import { useState } from "react";

export default function HomePage() {
	const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

	const sessions = trpc.sessions.list.useQuery({ limit: 20 });
	const createSession = trpc.sessions.create.useMutation({
		onSuccess: (s) => setSelectedSessionId(s.id),
	});

	const messages = trpc.messages.list.useQuery(
		{ sessionId: selectedSessionId ?? "", limit: 100 },
		{ enabled: !!selectedSessionId },
	);
	const sendMessage = trpc.messages.send.useMutation({
		onSuccess: () => messages.refetch(),
	});

	const [input, setInput] = useState("");

	return (
		<div className="grid grid-cols-1 md:grid-cols-3 h-[100svh]">
			<aside className="border-r p-4 overflow-y-auto">
				<div className="flex items-center justify-between mb-3">
					<h2 className="font-semibold">Sessions</h2>
					<button
						className="px-2 py-1 text-sm bg-black text-white rounded"
						onClick={() => createSession.mutate({ title: "New chat" })}
					>
						New
					</button>
				</div>
				<ul className="space-y-1">
					{sessions.data?.items.map((s) => (
						<li key={s.id}>
							<button
								className={`w-full text-left px-2 py-1 rounded ${selectedSessionId === s.id ? "bg-gray-200" : "hover:bg-gray-100"}`}
								onClick={() => setSelectedSessionId(s.id)}
							>
								{s.title}
							</button>
						</li>
					))}
				</ul>
			</aside>
			<main className="md:col-span-2 flex flex-col h-full">
				<div className="flex-1 overflow-y-auto p-4 space-y-3">
					{selectedSessionId ? (
						messages.data?.items.map((m) => (
							<div key={m.id} className={`max-w-[80%] ${m.role === "user" ? "ml-auto" : "mr-auto"}`}>
								<div className={`px-3 py-2 rounded-lg ${m.role === "user" ? "bg-blue-600 text-white" : "bg-gray-200"}`}>{m.content}</div>
								<div className="text-xs text-gray-500 mt-1">{new Date(m.createdAt).toLocaleString()}</div>
							</div>
						))
					) : (
						<div className="h-full grid place-items-center text-gray-500">Select or create a session</div>
					)}
				</div>
				<form
					className="p-3 border-t flex gap-2"
					onSubmit={(e) => {
						e.preventDefault();
						if (!selectedSessionId || !input.trim()) return;
						sendMessage.mutate({ sessionId: selectedSessionId, content: input });
						setInput("");
					}}
				>
					<input
						value={input}
						onChange={(e) => setInput(e.target.value)}
						placeholder={selectedSessionId ? "Type your message..." : "Create or select a session first"}
						className="flex-1 border rounded px-3 py-2"
					/>
					<button className="px-4 py-2 bg-black text-white rounded" disabled={!selectedSessionId || sendMessage.isPending}>
						Send
					</button>
				</form>
			</main>
		</div>
	);
}

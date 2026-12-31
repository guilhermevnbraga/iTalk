"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { io } from "socket.io-client";
import useApi from "@/lib/useApi";
import { formatTime } from "@/lib/date";
import { Message, User } from "@/types";
import Avatar from "../avatar";
import Button from "../button";

export default function Chat({ friend, token }: { friend: User; token: string }) {
    const { ready, request } = useApi();
    const [messages, setMessages] = useState<Message[]>([]);
    const [content, setContent] = useState("");
    const end = useRef<HTMLLIElement>(null);

    function addMessage(message: Message) {
        setMessages((current) =>
            current.some(({ id }) => id === message.id) ? current : [...current, message]
        );
    }

    useEffect(() => {
        if (!ready) return;

        request(`/message/chat?receiverName=${friend.username}`)
            .then((response) => response.json())
            .then((data) => setMessages(data.messages));
    }, [ready, request, friend.username]);

    useEffect(() => {
        const socket = io(process.env.NEXT_PUBLIC_DB_URL as string, { auth: { token } });
        socket.on("new_message", (message: Message) => {
            if (message.senderId === friend.id || message.receiverId === friend.id) addMessage(message);
        });
        return () => {
            socket.disconnect();
        };
    }, [token, friend.id]);

    useEffect(() => {
        end.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const text = content.trim();
        if (!text) return;

        setContent("");
        const response = await request("/message/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ receiverName: friend.username, content: text }),
        });
        if (response.ok) addMessage((await response.json()).sent);
    }

    return (
        <section className="flex h-full min-h-0 flex-col">
            <header className="border-b border-line p-4">
                <Link href={`/${friend.username}`} className="flex items-center gap-3">
                    <Avatar name={friend.name} src={friend.profilePicture} size={40} />
                    <span className="font-display text-lg font-bold">{friend.name}</span>
                </Link>
            </header>
            <ul className="flex grow flex-col gap-3 overflow-y-auto p-4">
                {messages.map((message) => {
                    const mine = message.senderId !== friend.id;
                    return (
                        <li
                            key={message.id}
                            className={`max-w-[75%] border border-line px-3 py-2 ${
                                mine ? "self-end bg-ink text-paper" : "self-start bg-surface"
                            }`}
                        >
                            <p className="break-words">{message.content}</p>
                            <time className="block text-right text-xs opacity-70">{formatTime(message.date)}</time>
                        </li>
                    );
                })}
                <li ref={end} />
            </ul>
            <form onSubmit={handleSubmit} className="flex gap-2 border-t border-line p-4">
                <input
                    aria-label="Message"
                    placeholder="Type a message"
                    value={content}
                    className="min-w-0 grow border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onChange={(e) => setContent(e.target.value)}
                />
                <Button type="submit" variant="primary" disabled={!content.trim()}>
                    Send
                </Button>
            </form>
        </section>
    );
}

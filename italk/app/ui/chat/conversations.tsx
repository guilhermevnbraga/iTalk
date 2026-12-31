"use client";

import { useState } from "react";
import Link from "next/link";
import Avatar from "../avatar";
import useConversations from "./useConversations";

export default function Conversations({ searchable = false }: { searchable?: boolean }) {
    const conversations = useConversations();
    const [search, setSearch] = useState("");

    const visible = conversations.filter(({ friend }) =>
        friend.name.toLowerCase().includes(search.toLowerCase())
    );

    if (conversations.length === 0) {
        return <p className="p-6 text-sm text-muted">You don&apos;t have any friends yet.</p>;
    }

    return (
        <div className="flex flex-col">
            {searchable && (
                <input
                    type="search"
                    aria-label="Search chats"
                    placeholder="Search chats"
                    className="m-4 border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onChange={(e) => setSearch(e.target.value)}
                />
            )}
            <ul>
                {visible.map(({ friend, lastMessage }) => (
                    <li key={friend.id} className="border-b border-line/20 last:border-b-0">
                        <Link
                            href={`/${friend.username}/chat`}
                            className="flex items-center gap-3 p-4 hover:bg-surface"
                        >
                            <Avatar name={friend.name} src={friend.profilePicture} size={40} />
                            <div className="min-w-0 grow">
                                <div className="flex items-center gap-2">
                                    <span className="truncate font-bold">{friend.name}</span>
                                    {friend.status && (
                                        <span
                                            role="img"
                                            aria-label="Online"
                                            className="h-2 w-2 shrink-0 bg-accent"
                                        />
                                    )}
                                </div>
                                {lastMessage && (
                                    <p className="truncate text-sm text-muted">
                                        {lastMessage.senderId === friend.id ? "" : "You: "}
                                        {lastMessage.content}
                                    </p>
                                )}
                            </div>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import useApi from "@/lib/useApi";
import { User } from "@/types";
import Avatar from "../avatar";
import Button from "../button";

export default function Friends({ user, isOwner }: { user: User; isOwner: boolean }) {
    const { ready, request } = useApi();
    const [friends, setFriends] = useState<User[]>([]);

    const load = useCallback(async () => {
        const response = await request(`/friend/list?username=${user.username}`);
        if (response.ok) setFriends((await response.json()).friends);
    }, [request, user.username]);

    useEffect(() => {
        if (ready) load();
    }, [ready, load]);

    async function removeFriend(username: string) {
        await request(`/friend/delete?username=${username}`, { method: "DELETE" });
        load();
    }

    if (friends.length === 0) return <p className="text-muted">No friends yet.</p>;

    return (
        <ul>
            {friends.map((friend) => (
                <li key={friend.id} className="flex items-center justify-between border-b border-line/20 py-3 last:border-b-0">
                    <Link href={`/${friend.username}`} className="flex items-center gap-3">
                        <Avatar name={friend.name} src={friend.profilePicture} size={48} />
                        <span className="font-bold">{friend.name}</span>
                    </Link>
                    {isOwner && (
                        <Button variant="danger" onClick={() => removeFriend(friend.username)}>
                            Remove
                        </Button>
                    )}
                </li>
            ))}
        </ul>
    );
}

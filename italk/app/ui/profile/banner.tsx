"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import useApi from "@/lib/useApi";
import { User } from "@/types";
import Avatar from "../avatar";
import Button, { LinkButton } from "../button";

interface BannerProps {
    user: User;
    isOwner: boolean;
    hasFriend: boolean;
}

export default function Banner({ user, isOwner, hasFriend }: BannerProps) {
    const { request } = useApi();
    const router = useRouter();

    async function addFriend() {
        await request("/friend/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ friendEmail: user.email }),
        });
        router.refresh();
    }

    async function removeFriend() {
        await request(`/friend/delete?username=${user.username}`, { method: "DELETE" });
        router.refresh();
    }

    return (
        <section className="border-b border-line">
            <div className="relative h-40 border-b border-line bg-surface sm:h-56">
                {user.banner && (
                    <Image
                        src={`data:image/jpeg;base64,${user.banner}`}
                        alt="Banner"
                        fill
                        className="object-cover"
                    />
                )}
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 p-6">
                <div className="flex items-end gap-4">
                    <div className="relative -mt-16 bg-paper p-1">
                        <Avatar name={user.name} src={user.profilePicture} size={96} />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold">{user.name}</h1>
                        <p className="text-muted">@{user.username}</p>
                    </div>
                </div>
                {!isOwner && (
                    <div className="flex gap-2">
                        {hasFriend ? (
                            <>
                                <LinkButton href={`/${user.username}/chat`}>Message</LinkButton>
                                <Button variant="danger" onClick={removeFriend}>
                                    Remove friend
                                </Button>
                            </>
                        ) : (
                            <Button variant="primary" onClick={addFriend}>
                                Add friend
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}

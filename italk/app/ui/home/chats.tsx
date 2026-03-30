"use client";

import { UserIcon } from "@heroicons/react/24/solid";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { User, Message } from "@/types";
import { useSession } from "next-auth/react";
import { io } from "socket.io-client";

export default function Chats({
    email,
    username,
}: {
    email: string;
    username: string;
}) {
    const { data: session } = useSession();
    const [lastMessages, setLastMessages] = useState<Message[]>([]);
    const [friends, setFriends] = useState<User[]>([]);

    const fetchFriends = async () => {
        if (!session?.user?.token) return;
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_DB_URL}/friend/list`,
                {
                    headers: {
                        Authorization: `Bearer ${session.user.token}`,
                    },
                }
            );

            const friendData = await response.json();
            if (friendData.friends) {
                setFriends(friendData.friends);
                
                const messagePromises = friendData.friends.map(async (friend: User) => {
                    const msgResponse = await fetch(
                        `${process.env.NEXT_PUBLIC_DB_URL}/message/last?receiverName=${friend.username}`,
                        {
                            headers: {
                                Authorization: `Bearer ${session.user.token}`,
                            },
                        }
                    );
                    const msgData = await msgResponse.json();
                    return msgData.lastMessage;
                });

                const fetchedMessages = await Promise.all(messagePromises);
                setLastMessages(fetchedMessages.filter(m => m !== null));
            }
        } catch (err) {
            console.error("Error fetching friends or messages:", err);
        }
    };

    useEffect(() => {
        if (!session?.user?.token) return;

        const socket = io(process.env.NEXT_PUBLIC_DB_URL as string, {
            auth: { token: session.user.token },
        });

        socket.on("new_message", (newMessage: Message) => {
            setLastMessages((prev) => {
                const filtered = prev.filter(m => 
                    !(m.senderId === newMessage.senderId && m.receiverId === newMessage.receiverId) &&
                    !(m.senderId === newMessage.receiverId && m.receiverId === newMessage.senderId)
                );
                return [newMessage, ...filtered];
            });
        });

        const interval = setInterval(() => {
            fetchFriends();
        }, 60000); // Polling de backup a cada 1min

        return () => {
            socket.disconnect();
            clearInterval(interval);
        };
    }, [session]);

    useEffect(() => {
        fetchFriends();
    }, [session]);

    return (
        <div
            className={`p-6 ${
                friends.length === 0 ? "flex justify-center" : ""
            }`}
        >
            {friends.length > 0 ? (
                friends.map((user: User, idx: number) => {
                    return (
                        <div
                            key={idx}
                            className={`flex flex-col ${
                                idx === friends.length - 1 ? "" : "mb-6"
                            }`}
                        >
                            <Link
                                className="flex flex-col 2xl:flex-row items-center"
                                href={`/${user.username}/chat`}
                            >
                                <div className="flex">
                                    {user.profilePicture ? (
                                        <Image
                                            src={`data:image/jpeg;base64,${user.profilePicture}`}
                                            alt="perfil"
                                            width={100}
                                            height={100}
                                            className="w-20 h-20 mr-2 rounded-full p-1"
                                        />
                                    ) : (
                                        <UserIcon className="w-20 h-20 mr-3 text-gray-400 border-2 rounded-full p-1"></UserIcon>
                                    )}
                                    {user.status ? (
                                        <div className="bg-yellow-400 w-4 h-4 rounded-full absolute ml-14"></div>
                                    ) : null}
                                </div>
                                <div
                                    className={`hidden 2xl:flex h-full flex flex-col items-start ${
                                        lastMessages.length >= idx + 1
                                            ? "justify-between"
                                            : "justify-center"
                                    }`}
                                >
                                    <span
                                        className={`${
                                            lastMessages.length >= idx + 1
                                                ? "mt-3"
                                                : ""
                                        }`}
                                    >
                                        {user.name}
                                    </span>
                                    {lastMessages.length >= idx + 1 ? (
                                        <span className="mb-3 text-gray-500 font-medium text-center">
                                            {`${lastMessages[idx].senderName}: ${lastMessages[idx].content}`}
                                        </span>
                                    ) : null}
                                </div>
                            </Link>
                        </div>
                    );
                })
            ) : (
                <span className="text-gray-400 text-center">
                    You don&apos;t have any friends yet
                </span>
            )}
        </div>
    );
}

"use client";

import { useEffect, useState, useRef } from "react";
import { UserIcon, PaperAirplaneIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import Image from "next/image";

import { User, Message } from "@/types";
import { useSession } from "next-auth/react";
import { io, Socket } from "socket.io-client";

export default function Chat({
    username,
    email,
}: {
    username: string;
    email: string;
}) {
    const { data: session } = useSession();
    const [userName, setUsername] = useState("");
    const [friend, setFriend] = useState<User | null>(null);
    const [message, setMessage] = useState("");
    const [messages, setMessages] = useState<Message[]>([]);
    const [disableSend, setDisableSend] = useState(true);
    const messageRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const socketRef = useRef<Socket | null>(null);

    const fetchFriend = async () => {
        if (!session?.user?.token) return;
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_DB_URL}/user/username/${username}`,
            {
                headers: {
                    Authorization: `Bearer ${session.user.token}`,
                },
            }
        );

        const data = await response.json();
        if (response.status === 400 || response.status === 401) {
            console.log(data);
        } else {
            setFriend(data.user);
        }
    };

    const fetchUser = async () => {
        if (!session?.user?.token) return;
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_DB_URL}/user/email/${email}`,
            {
                headers: {
                    Authorization: `Bearer ${session.user.token}`,
                },
            }
        );

        const data = await response.json();
        if (response.status === 400 || response.status === 401) {
            console.log(data);
        } else {
            setUsername(data.user.username);
        }
    };

    const fetchMessages = async () => {
        if (!session?.user?.token || !userName) return;
        const response = await fetch(
            `${process.env.NEXT_PUBLIC_DB_URL}/message/chat?receiverName=${username}`,
            {
                headers: {
                    Authorization: `Bearer ${session.user.token}`,
                },
            }
        );

        const data = await response.json();
        if (response.status === 400 || response.status === 401) {
            console.log(data);
        } else {
            setMessages(data.messages);
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    useEffect(() => {
        if (session?.user?.token) {
            fetchUser();
            fetchFriend();
        }
    }, [session]);

    // Socket.io initialization
    useEffect(() => {
        if (!session?.user?.token || !friend?.id) return;

        const socket = io(process.env.NEXT_PUBLIC_DB_URL as string, {
            auth: { token: session.user.token },
        });
        socketRef.current = socket;

        socket.on("new_message", (newMessage: Message) => {
            // Se a mensagem for do amigo atual, adicionamos ao chat
            if (newMessage.senderId === friend.id) {
                setMessages((prev) => [...prev, newMessage]);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [session, friend?.id]);

    useEffect(() => {
        if (userName !== "" && session?.user?.token) {
            fetchMessages();
        }
    }, [userName, session]);

    const handleSendMessage = async () => {
        if (!session?.user?.token) return;
        
        const currentMessageContent = message;
        setMessage("");
        if (messageRef.current) {
            messageRef.current.value = "";
        }
        setDisableSend(true);

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_DB_URL}/message/send`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.user.token}`,
                },
                body: JSON.stringify({
                    receiverName: username,
                    content: currentMessageContent,
                }),
            }
        );

        const data = await response.json();
        if (response.status === 200) {
            // Adicionamos nossa própria mensagem localmente para feedback instantâneo
            const myMessage: Message = {
                id: Date.now(), // ID temporário
                senderId: session.user.id,
                receiverId: friend?.id || 0,
                content: currentMessageContent,
                date: Date.now().toString(),
            };
            setMessages((prev) => [...prev, myMessage]);
        } else {
            console.log(data);
        }
    };

    return (
        <section className="flex flex-col w-full grow">
            <section className="py-3 px-6 shadow-[1px_1px_0_0_rgba(200,200,200,0.5)] w-full h-fit">
                <div className="flex justify-between items-center">
                    <Link className="flex items-center" href={`/${username}`}>
                        {friend ? (
                            friend.profilePicture ? (
                                <Image
                                    src={`data:image/jpeg;base64,${friend.profilePicture}`}
                                    alt="perfil"
                                    width={100}
                                    height={100}
                                    className="w-16 h-16 mr-2 rounded-[50%] p-1"
                                />
                            ) : (
                                <UserIcon className="w-16 h-16 mr-3 text-gray-400 border-2 rounded-[50%] p-1"></UserIcon>
                            )
                        ) : null}
                        <p>{friend ? friend.name : ""}</p>
                    </Link>
                </div>
            </section>
            <section className="w-full grow bg-gray-100 flex flex-col h-full overflow-y-auto">
                {messages.map((message, idx) => (
                    <div
                        key={idx}
                        className={`flex ${
                            friend && message.senderId === friend.id &&
                            message.receiverId !== friend.id
                                ? "justify-start"
                                : "justify-end"
                        }`}
                    >
                        <div
                            className={`flex items-center p-2 m-3 shadow-[1px_1px_0_0_rgba(200,200,200,0.5)] bg-white rounded-2xl max-w-[69%] ${
                                friend && message.senderId === friend.id &&
                                message.receiverId !== friend.id
                                    ? "rounded-bl-none"
                                    : "rounded-br-none"
                            }`}
                        >
                            <p className="flex w-full text-start mr-2 break-all">
                                {message.content}
                            </p>
                            <p className="flex text-end text-xs h-full items-end">
                                {new Date(
                                    parseInt(message.date || "0")
                                ).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                    hour12: false,
                                })}
                            </p>
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </section>
            <section>
                <div className="flex justify-between items-center py-3 px-6 shadow-[1px_1px_0_0_rgba(200,200,200,0.5)] w-full h-fit">
                    <input
                        ref={messageRef}
                        type="text"
                        placeholder="Type a message"
                        className="focus:outline-0 bg-gray-100 grow p-3 rounde-2xl mr-4"
                        onChange={(e) => {
                            if (e.target.value.trim() === "")
                                setDisableSend(true);
                            else {
                                setMessage(e.target.value.trim());
                                setDisableSend(false);
                            }
                        }}
                    />
                    <div className="flex items-center">
                        <button
                            className={disableSend ? "hidden" : ""}
                            onClick={handleSendMessage}
                        >
                            <PaperAirplaneIcon className="w-9 h-9 text-gray-700"></PaperAirplaneIcon>
                        </button>
                    </div>
                </div>
            </section>
        </section>
    );
}

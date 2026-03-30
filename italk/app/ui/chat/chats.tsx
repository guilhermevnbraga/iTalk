"use client";

import { useEffect, useState } from "react";
import { MagnifyingGlassIcon } from "@heroicons/react/24/solid";
import { UserIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import Image from "next/image";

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
    const [friends, setFriends] = useState<User[]>([]);
    const { data: session } = useSession();
    const [search, setSearch] = useState("");
    const [lastMessages, setLastMessages] = useState<Message[]>([]);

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
        fetchFriends();
    }, [session]);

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

    return (
        <aside className="w-1/4 flex flex-col items-center shadow-[-3px_3px_6px_0px_rgba(0,0,0,0.3)] min-h-full">
            <div className="mt-4 text-xl font-medium">Chats</div>
            <div className="flex p-2 mt-3 border-2 border-gray-700 rounded-2xl bg-gray-100 h-fit w-11/12">
                <MagnifyingGlassIcon className="hidden 2xl:flex h-6 w-6 mr-3" />
                <input
                    type="text"
                    placeholder="Search"
                    className="focus:outline-0 bg-gray-100"
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>
            <div className="w-full mt-6">
                {friends
                    ? friends.length > 0
                        ? friends.map((user: User, idx: number) => {
                              if (!user.name.toLowerCase().includes(search))
                                  return null;

                              let lastMessage: Message | null = null;
                              const userReceiver = lastMessages.find(
                                  (message) =>
                                      message.receiverName === user.name
                              );
                              const userSender = lastMessages.find(
                                  (message) => message.senderName === user.name
                              );
                              if (userReceiver) {
                                  lastMessage = userReceiver;
                              } else if (userSender) {
                                  lastMessage = userSender;
                              } else {
                                  lastMessage = null;
                              }

                              return (
                                  <div
                                      key={idx}
                                      className="flex justify-between shadow-[0_1px_1px_0_rgba(0,0,0,0.1)] hover:bg-gray-100 py-1 p-3"
                                  >
                                      <Link
                                          className="flex"
                                          href={`/${user.username}/chat`}
                                      >
                                          <div className="flex">
                                              {user.profilePicture ? (
                                                  <Image
                                                      src={`data:image/jpeg;base64,${user.profilePicture}`}
                                                      alt="perfil"
                                                      width={100}
                                                      height={100}
                                                      className="w-20 h-20 mr-2 rounded-[50%] p-1"
                                                  />
                                              ) : (
                                                  <UserIcon className="w-20 h-20 mr-3 text-gray-400 border-2 rounded-[50%] p-1"></UserIcon>
                                              )}
                                              <div
                                                  className={`relative right-8 top-1 ${
                                                      user.status
                                                          ? "bg-yellow-400"
                                                          : ""
                                                  } w-4 h-4 rounded-2xl`}
                                              ></div>
                                          </div>
                                          <div
                                              className={`h-full flex flex-col ${
                                                  lastMessages.length >= idx + 1
                                                      ? "justify-between"
                                                      : "justify-center"
                                              }`}
                                          >
                                              <span
                                                  className={`${
                                                      lastMessages.length >=
                                                      idx + 1
                                                          ? "mt-3"
                                                          : null
                                                  }`}
                                              >
                                                  {user.name}
                                              </span>
                                              {lastMessages.length >=
                                              idx + 1 ? (
                                                  <span className="mb-3 text-gray-500 font-medium">
                                                      {`${lastMessages[idx].senderName}: ${lastMessages[idx].content}`}
                                                  </span>
                                              ) : null}
                                          </div>
                                      </Link>
                                  </div>
                              );
                          })
                        : null
                    : null}
            </div>
        </aside>
    );
}

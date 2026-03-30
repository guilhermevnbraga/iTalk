"use client";

import { useState, useEffect } from "react";
import { UserIcon, MapPinIcon, HeartIcon as HeartIconSolid, ChatBubbleLeftIcon as ChatIconSolid } from "@heroicons/react/24/solid";
import { HeartIcon as HeartIconOutline, ChatBubbleLeftIcon as ChatIconOutline } from "@heroicons/react/24/outline";
import Link from "next/link";
import Image from "next/image";
import { Post, Comment } from "@/types";
import { useSession } from "next-auth/react";

interface HeaderProps {
    username?: string;
}

export default function Posts({ username }: HeaderProps) {
    const { data: session } = useSession();
    const [elements, setElements] = useState<Post[]>([]);
    const [ids, setIds] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const fetchPosts = async () => {
        if (loading || !session?.user?.token) return;

        setLoading(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_DB_URL}/post/user?ids=${JSON.stringify(ids)}&username=${username}`,
                {
                    headers: {
                        Authorization: `Bearer ${session.user.token}`,
                    },
                }
            );

            const data = await response.json();
            if (response.status === 400) {
                console.log(data);
            } else {
                const posts = data.posts;

                posts.forEach((post: Post) => {
                    if (!ids.includes(post.id)) {
                        setElements((prevElements) => {
                            const newElement: Post = {
                                id: post.id,
                                userId: post.userId,
                                name: post.name,
                                message: post.message,
                                profilePicture: post.profilePicture || null,
                                locale: post.locale || null,
                                mood: post.mood || null,
                                pictures: post.pictures || [],
                                attachments: post.attachments || [],
                                date: post.date,
                                username: post.username,
                                likesCount: post.likesCount || 0,
                                commentsCount: post.commentsCount || 0,
                                hasLiked: post.hasLiked || false,
                            };
                            const updatedElements = [
                                ...prevElements,
                                newElement,
                            ];
                            setIds((prevIds) => [...prevIds, newElement.id]);
                            return updatedElements;
                        });
                    }
                });
            }
        } catch (error) {
            console.error("Failed to fetch posts:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchPosts();
    }, []);

    useEffect(() => {
        const handleScroll = async () => {
            if (
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight
            ) {
                await fetchPosts();
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [ids, loading]);

    const handleToggleLike = async (postId: string) => {
        if (!session?.user?.token) return;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/post/like`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.user.token}`,
                },
                body: JSON.stringify({ postId }),
            });

            const data = await response.json();
            if (response.status === 200) {
                setElements((prev) =>
                    prev.map((el) =>
                        el.id === postId
                            ? {
                                  ...el,
                                  hasLiked: data.hasLiked,
                                  likesCount: data.hasLiked
                                      ? el.likesCount + 1
                                      : el.likesCount - 1,
                              }
                            : el
                    )
                );
            }
        } catch (err) {
            console.error(err);
        }
    };

    const [activeComments, setActiveComments] = useState<{ [key: string]: Comment[] }>({});
    const [expanding, setExpanding] = useState<{ [key: string]: boolean }>({});

    const fetchComments = async (postId: string) => {
        if (!session?.user?.token) return;
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/post/comments/${postId}`, {
                headers: {
                    Authorization: `Bearer ${session.user.token}`,
                },
            });
            const data = await response.json();
            setActiveComments(prev => ({ ...prev, [postId]: data.comments }));
        } catch (err) {
            console.error(err);
        }
    };

    const handleAddComment = async (postId: string, content: string) => {
        if (!session?.user?.token || !content.trim()) return;

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/post/comment`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${session.user.token}`,
                },
                body: JSON.stringify({ postId, content }),
            });

            const data = await response.json();
            if (response.status === 200) {
                setActiveComments(prev => ({
                    ...prev,
                    [postId]: [...(prev[postId] || []), data.comment]
                }));
                setElements(prev => prev.map(el => el.id === postId ? { ...el, commentsCount: el.commentsCount + 1 } : el));
            }
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <>
            {elements.map((element, index) => (
                <div
                    key={index}
                    className="flex flex-col w-full bg-white rounded-2xl shadow-[0_5px_15px_0px_rgba(0,0,0,0.15)] p-6 mb-6"
                >
                    <div className="flex flex-col sm:flex-row justify-between">
                        <Link
                            href={`/${element.username}`}
                            className="flex flex-row mb-2"
                        >
                            {element.profilePicture ? (
                                <Image
                                    src={`data:image/jpeg;base64,${element.profilePicture}`}
                                    alt="perfil"
                                    className="w-16 h-16 mr-2 rounded-[50%] p-1"
                                    width={100}
                                    height={100}
                                />
                            ) : (
                                <UserIcon className="bg-gray-300 text-gray-500 w-12 h-12 mr-2 rounded-[50%] p-1" />
                            )}
                            <div className="flex flex-col justify-center">
                                <span className="">{`${element.name} ${
                                    element.mood
                                        ? `is feeling ${element.mood}.`
                                        : ""
                                }`}</span>
                                {element.locale ? (
                                    <div className="flex flex-row items-center">
                                        <MapPinIcon className="w-4 h-4 text-gray-500 mr-0.5" />
                                        <span className="font-light text-sm">{`in ${element.locale}`}</span>
                                    </div>
                                ) : null}
                            </div>
                        </Link>
                        <aside className="font-thin text-sm sm:text-base">
                            <span>{(() => {
                                const d = new Date(parseInt(element.date));
                                return `${
                                    d.getMonth() + 1 >= 10
                                        ? d.getMonth() + 1
                                        : "0" + (d.getMonth() + 1)
                                } / ${
                                    d.getDate() >= 10
                                        ? d.getDate()
                                        : "0" + d.getDate()
                                } / ${d.getFullYear()} - ${
                                    d.getHours() % 12 === 0
                                        ? 12
                                        : d.getHours() % 12
                                }:${
                                    d.getMinutes() >= 10
                                        ? d.getMinutes()
                                        : "0" + d.getMinutes()
                                } ${d.getHours() >= 12 ? "PM" : "AM"}`;
                            })()}</span>
                        </aside>
                    </div>
                    <span className="mb-6 text-wrap break-words whitespace-pre-wrap">
                        {element.message}
                    </span>
                    <div className="flex flex-row flex-wrap justify-between">
                        {element.pictures
                            ? element.pictures.map((p, idx) => (
                                  <figure
                                      key={idx}
                                      className="flex items-center m-1"
                                  >
                                      <Image
                                          src={`data:image/jpeg;base64,${p}`}
                                          alt="perfil"
                                          width={360}
                                          height={100}
                                          className="hover:cursor-pointer"
                                      />
                                  </figure>
                              ))
                            : null}
                    </div>
                    <div className="flex flex-col mt-1 mb-4">
                        {element.attachments
                            ? element.attachments.map((p, idx) => {
                                  return (
                                      <a
                                          key={idx}
                                          href={`data:application/pdf;base64,${p[1]}`}
                                          download={p[0]}
                                          className="text-blue-500"
                                      >
                                          {p[0] ? p[0] : "Download"}
                                      </a>
                                  );
                              })
                            : null}
                    </div>

                    {/* Social Actions */}
                    <div className="flex items-center space-x-6 border-t pt-4">
                        <button 
                            onClick={() => handleToggleLike(element.id)}
                            className="flex items-center space-x-1 group"
                        >
                            {element.hasLiked ? (
                                <HeartIconSolid className="w-6 h-6 text-red-500 transform group-active:scale-125 transition-transform" />
                            ) : (
                                <HeartIconOutline className="w-6 h-6 text-gray-500 group-hover:text-red-500 transform group-active:scale-125 transition-transform" />
                            )}
                            <span className={element.hasLiked ? "text-red-500 font-medium" : "text-gray-500"}>
                                {element.likesCount}
                            </span>
                        </button>

                        <button 
                            onClick={() => {
                                if (!expanding[element.id]) fetchComments(element.id);
                                setExpanding(prev => ({ ...prev, [element.id]: !prev[element.id] }));
                            }}
                            className="flex items-center space-x-1 group"
                        >
                            <ChatIconOutline className="w-6 h-6 text-gray-500 group-hover:text-blue-500" />
                            <span className="text-gray-500 group-hover:text-blue-500">
                                {element.commentsCount}
                            </span>
                        </button>
                    </div>

                    {/* Comments Section */}
                    {expanding[element.id] && (
                        <div className="mt-4 pt-4 border-t bg-gray-50 rounded-b-2xl -mx-6 -mb-6 p-6">
                            <div className="space-y-4 mb-4">
                                {activeComments[element.id]?.map((comment, cIdx) => (
                                    <div key={cIdx} className="flex space-x-3">
                                        {comment.profilePicture ? (
                                            <Image 
                                                src={`data:image/jpeg;base64,${comment.profilePicture}`} 
                                                alt={comment.name}
                                                width={32} height={32}
                                                className="w-8 h-8 rounded-full"
                                            />
                                        ) : (
                                            <UserIcon className="w-8 h-8 text-gray-400 bg-gray-200 rounded-full p-1" />
                                        )}
                                        <div className="flex-1 bg-white p-3 rounded-2xl shadow-sm">
                                            <div className="flex justify-between items-center mb-1">
                                                <span className="font-bold text-sm">{comment.name}</span>
                                                <span className="text-xs text-gray-400">
                                                    {new Date(parseInt(comment.date)).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-700">{comment.content}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            
                            <div className="flex items-center space-x-2">
                                <input 
                                    type="text"
                                    placeholder="Write a comment..."
                                    className="flex-1 bg-white border rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            handleAddComment(element.id, e.currentTarget.value);
                                            e.currentTarget.value = "";
                                        }
                                    }}
                                />
                            </div>
                        </div>
                    )}
                </div>
            ))}
        </>
    );
}

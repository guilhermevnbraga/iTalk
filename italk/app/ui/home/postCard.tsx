"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import useApi from "@/lib/useApi";
import { formatDate } from "@/lib/date";
import { Post } from "@/types";
import Avatar from "../avatar";
import Comments from "./comments";

interface PostCardProps {
    post: Post;
    onChange: (changes: Partial<Post>) => void;
}

export default function PostCard({ post, onChange }: PostCardProps) {
    const { request } = useApi();
    const [commentsOpen, setCommentsOpen] = useState(false);

    async function toggleLike() {
        const response = await request("/post/like", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ postId: post.id }),
        });
        if (!response.ok) return;

        const { hasLiked } = await response.json();
        onChange({
            hasLiked,
            likesCount: post.likesCount + (hasLiked ? 1 : -1),
        });
    }

    return (
        <article className="flex flex-col gap-4 border border-line p-4">
            <header className="flex flex-wrap items-center justify-between gap-2">
                <Link href={`/${post.username}`} className="flex items-center gap-3">
                    <Avatar name={post.name} src={post.profilePicture} size={40} />
                    <span>
                        <span className="font-bold">{post.name}</span>
                        {post.mood && <span className="text-muted"> is feeling {post.mood}</span>}
                        {post.locale && <span className="block text-sm text-muted">in {post.locale}</span>}
                    </span>
                </Link>
                <time className="text-sm text-muted">{formatDate(post.date)}</time>
            </header>

            <p className="whitespace-pre-wrap break-words">{post.message}</p>

            {post.pictures.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2">
                    {post.pictures.map((picture, index) => (
                        <li key={index}>
                            <Image
                                src={`data:image/jpeg;base64,${picture}`}
                                alt={`Picture ${index + 1} from ${post.name}`}
                                width={480}
                                height={480}
                                className="h-auto w-full border border-line"
                            />
                        </li>
                    ))}
                </ul>
            )}

            {post.attachments.length > 0 && (
                <ul className="flex flex-col gap-1 text-sm">
                    {post.attachments.map(([title, content], index) => (
                        <li key={index}>
                            <a
                                href={`data:application/octet-stream;base64,${content}`}
                                download={title}
                                className="underline underline-offset-4 hover:text-accent"
                            >
                                {title || "Download"}
                            </a>
                        </li>
                    ))}
                </ul>
            )}

            <footer className="flex gap-6 border-t border-line pt-4 text-sm font-bold uppercase tracking-wider">
                <button
                    onClick={toggleLike}
                    aria-pressed={post.hasLiked}
                    className={post.hasLiked ? "text-accent" : "hover:text-accent"}
                >
                    Like {post.likesCount}
                </button>
                <button
                    onClick={() => setCommentsOpen(!commentsOpen)}
                    aria-expanded={commentsOpen}
                    className="hover:text-accent"
                >
                    Comments {post.commentsCount}
                </button>
            </footer>

            {commentsOpen && (
                <Comments
                    postId={post.id}
                    onAdd={() => onChange({ commentsCount: post.commentsCount + 1 })}
                />
            )}
        </article>
    );
}

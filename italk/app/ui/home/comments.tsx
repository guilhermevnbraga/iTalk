"use client";

import { useEffect, useState } from "react";
import useApi from "@/lib/useApi";
import { formatDate } from "@/lib/date";
import { Comment } from "@/types";
import Avatar from "../avatar";

interface CommentsProps {
    postId: string;
    onAdd: () => void;
}

export default function Comments({ postId, onAdd }: CommentsProps) {
    const { ready, request } = useApi();
    const [comments, setComments] = useState<Comment[]>([]);
    const [content, setContent] = useState("");

    useEffect(() => {
        if (!ready) return;

        request(`/post/comments/${postId}`)
            .then((response) => response.json())
            .then((data) => setComments(data.comments));
    }, [ready, request, postId]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!content.trim()) return;

        const response = await request("/post/comment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ postId, content }),
        });
        if (!response.ok) return;

        const { comment } = await response.json();
        setComments([...comments, comment]);
        setContent("");
        onAdd();
    }

    return (
        <div className="flex flex-col gap-4 border-t border-line pt-4">
            <ul className="flex flex-col gap-4">
                {comments.map((comment) => (
                    <li key={comment.id} className="flex gap-3">
                        <Avatar name={comment.name} src={comment.profilePicture} size={32} />
                        <div className="min-w-0">
                            <p className="text-sm">
                                <span className="font-bold">{comment.name}</span>{" "}
                                <span className="text-muted">{formatDate(comment.date)}</span>
                            </p>
                            <p className="break-words">{comment.content}</p>
                        </div>
                    </li>
                ))}
            </ul>
            <form onSubmit={handleSubmit}>
                <input
                    aria-label="Write a comment"
                    placeholder="Write a comment"
                    value={content}
                    className="w-full border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onChange={(e) => setContent(e.target.value)}
                />
            </form>
        </div>
    );
}

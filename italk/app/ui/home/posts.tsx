"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import useApi from "@/lib/useApi";
import { Post } from "@/types";
import PostCard from "./postCard";

export default function Posts({ username }: { username?: string }) {
    const { ready, request } = useApi();
    const [posts, setPosts] = useState<Post[]>([]);
    const [finished, setFinished] = useState(false);
    const loading = useRef(false);
    const postsRef = useRef(posts);
    postsRef.current = posts;

    const loadMore = useCallback(async () => {
        if (loading.current) return;
        loading.current = true;

        const query = new URLSearchParams({
            ids: JSON.stringify(postsRef.current.map(({ id }) => id)),
        });
        if (username) query.set("username", username);

        const response = await request(`/post/user?${query}`);
        if (response.ok) {
            const { posts: next } = await response.json();
            setPosts((current) => [...current, ...next]);
            setFinished(next.length === 0);
        }
        loading.current = false;
    }, [request, username]);

    useEffect(() => {
        if (ready) loadMore();
    }, [ready, loadMore]);

    useEffect(() => {
        if (finished) return;

        function loadNearBottom() {
            const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 200;
            if (bottom) loadMore();
        }

        window.addEventListener("scroll", loadNearBottom);
        return () => window.removeEventListener("scroll", loadNearBottom);
    }, [finished, loadMore]);

    function updatePost(id: string, changes: Partial<Post>) {
        setPosts((current) => current.map((post) => (post.id === id ? { ...post, ...changes } : post)));
    }

    if (finished && posts.length === 0) return <p className="text-muted">No posts yet.</p>;

    return (
        <div className="flex flex-col gap-6">
            {posts.map((post) => (
                <PostCard key={post.id} post={post} onChange={(changes) => updatePost(post.id, changes)} />
            ))}
        </div>
    );
}

"use client";

import { useState } from "react";
import useApi from "@/lib/useApi";
import { User } from "@/types";
import Button from "../button";

export default function About({ user, isOwner }: { user: User; isOwner: boolean }) {
    const { request } = useApi();
    const [saved, setSaved] = useState(user.about ?? "");
    const [draft, setDraft] = useState(saved);
    const [editing, setEditing] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const response = await request("/user/about", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ about: draft }),
        });
        if (!response.ok) return;

        setSaved(draft);
        setEditing(false);
    }

    if (!editing) {
        return (
            <div className="flex flex-col items-start gap-4">
                <p className="whitespace-pre-wrap break-words">{saved || "Nothing to see here."}</p>
                {isOwner && <Button onClick={() => setEditing(true)}>Edit</Button>}
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col items-start gap-4">
            <textarea
                aria-label="About"
                rows={8}
                value={draft}
                className="w-full border border-line bg-surface p-3"
                onChange={(e) => setDraft(e.target.value)}
            />
            <div className="flex gap-2">
                <Button type="submit" variant="primary">
                    Save
                </Button>
                <Button
                    type="button"
                    onClick={() => {
                        setDraft(saved);
                        setEditing(false);
                    }}
                >
                    Cancel
                </Button>
            </div>
        </form>
    );
}

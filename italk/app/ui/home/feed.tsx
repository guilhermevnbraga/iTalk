"use client";

import { useState } from "react";
import Post from "./post";
import Posts from "./posts";

interface FeedProps {
    profile: string | null;
    name: string;
}

export default function Feed({ profile, name }: FeedProps) {
    const [version, setVersion] = useState(0);

    return (
        <div className="flex flex-col gap-6">
            <Post profile={profile} name={name} onPosted={() => setVersion(version + 1)} />
            <Posts key={version} />
        </div>
    );
}

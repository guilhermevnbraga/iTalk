"use client";

import { useState } from "react";
import { User } from "@/types";
import Posts from "../home/posts";
import About from "./about";
import Account from "./account";
import Friends from "./friends";

export default function Tabs({ user, isOwner }: { user: User; isOwner: boolean }) {
    const tabs = [
        { name: "Posts", content: <Posts username={user.username} /> },
        { name: "Friends", content: <Friends user={user} isOwner={isOwner} /> },
        { name: "About", content: <About user={user} isOwner={isOwner} /> },
        ...(isOwner ? [{ name: "Account", content: <Account user={user} /> }] : []),
    ];
    const [active, setActive] = useState(tabs[0].name);

    return (
        <div>
            <div role="tablist" className="grid border-b border-line" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)` }}>
                {tabs.map(({ name }) => (
                    <button
                        key={name}
                        role="tab"
                        aria-selected={active === name}
                        onClick={() => setActive(name)}
                        className="border-b-4 border-transparent p-4 font-display font-bold hover:text-accent aria-selected:border-accent"
                    >
                        {name}
                    </button>
                ))}
            </div>
            {tabs.map(({ name, content }) => (
                <div key={name} role="tabpanel" hidden={active !== name} className="p-6">
                    {content}
                </div>
            ))}
        </div>
    );
}

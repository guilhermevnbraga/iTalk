"use client";

import { useEffect, useRef, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import Avatar from "../avatar";
import { User } from "@/types";

interface HeaderProps {
    name: string;
    username: string;
    profile: string | null;
}

export default function Header({ name, username, profile }: HeaderProps) {
    const { data: session } = useSession();
    const [menuOpen, setMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [results, setResults] = useState<User[]>([]);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function closeOnOutsideClick(event: MouseEvent) {
            if (!searchRef.current?.contains(event.target as Node)) setSearchOpen(false);
        }

        document.addEventListener("mousedown", closeOnOutsideClick);
        return () => document.removeEventListener("mousedown", closeOnOutsideClick);
    }, []);

    async function searchUsers(search: string) {
        if (!search.trim()) return setResults([]);

        const response = await fetch(
            `${process.env.NEXT_PUBLIC_DB_URL}/user/search/${encodeURIComponent(search)}`,
            { headers: { Authorization: `Bearer ${session?.user?.token}` } }
        );
        if (response.ok) setResults((await response.json()).user);
    }

    async function logOut() {
        await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/user/logout`, {
            method: "POST",
            headers: { Authorization: `Bearer ${session?.user?.token}` },
        });
        signOut();
    }

    return (
        <header className="relative flex items-center justify-between gap-4 border-b border-line px-6 py-3">
            <Link href="/home" className="font-display text-2xl font-bold tracking-tight">
                iTalk<span className="text-accent">.</span>
            </Link>

            <div ref={searchRef} className="relative w-full max-w-md">
                <input
                    type="search"
                    aria-label="Search people"
                    placeholder="Search people"
                    className="w-full border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onFocus={() => setSearchOpen(true)}
                    onChange={(e) => searchUsers(e.target.value)}
                />
                {searchOpen && results.length > 0 && (
                    <ul className="absolute left-0 top-full z-10 w-full border border-t-0 border-line bg-paper">
                        {results.map((user) => (
                            <li key={user.id}>
                                <Link
                                    href={`/${user.username}`}
                                    className="flex items-center gap-3 p-3 hover:bg-surface"
                                >
                                    <Avatar name={user.name} src={user.profilePicture} size={32} />
                                    {user.name}
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div className="relative">
                <button
                    aria-expanded={menuOpen}
                    aria-label="Account menu"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex items-center gap-3"
                >
                    <span className="hidden font-bold sm:inline">{name}</span>
                    <Avatar name={name} src={profile} size={36} />
                </button>
                {menuOpen && (
                    <div className="absolute right-0 top-full z-10 mt-3 flex w-48 flex-col border border-line bg-paper">
                        <Link href={`/${username}`} className="border-b border-line p-3 hover:bg-surface">
                            Your profile
                        </Link>
                        <button onClick={logOut} className="p-3 text-left hover:bg-surface hover:text-accent">
                            Log out
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}

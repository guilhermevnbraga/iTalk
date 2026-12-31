import Link from "next/link";
import { LinkButton } from "./button";

export default function Header() {
    return (
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
            <Link href="/" className="font-display text-2xl font-bold tracking-tight">
                iTalk<span className="text-accent">.</span>
            </Link>
            <LinkButton href="/account/login">Log in</LinkButton>
        </header>
    );
}

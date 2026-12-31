import Link from "next/link";

export default function Nav({ username }: { username: string }) {
    const links = [
        { href: "/home", label: "Home" },
        { href: `/${username}`, label: "My profile" },
        { href: `/${username}/chat`, label: "Chats" },
    ];

    return (
        <nav className="flex border-b border-line lg:flex-col lg:border-b-0">
            {links.map(({ href, label }) => (
                <Link
                    key={label}
                    href={href}
                    className="flex-1 border-r border-line p-4 font-display font-bold hover:text-accent lg:flex-none lg:border-b lg:border-r-0 lg:last:border-b-0"
                >
                    {label}
                </Link>
            ))}
        </nav>
    );
}

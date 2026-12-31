import Link from "next/link";

const links = [
    { href: "https://github.com/guilhermevnbraga", label: "GitHub" },
    { href: "https://www.linkedin.com/in/guilhermevnbraga/", label: "LinkedIn" },
];

export default function Footer() {
    return (
        <footer className="flex flex-col items-center justify-between gap-2 border-t border-line px-6 py-4 text-sm sm:flex-row">
            <span>© {new Date().getFullYear()} Guilherme Braga</span>
            <nav className="flex gap-6">
                {links.map(({ href, label }) => (
                    <Link
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        className="underline underline-offset-4 hover:text-accent"
                    >
                        {label}
                    </Link>
                ))}
            </nav>
        </footer>
    );
}

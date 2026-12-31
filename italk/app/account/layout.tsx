import Link from "next/link";
import Footer from "../ui/footer";

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="border-b border-line px-6 py-4">
                <Link href="/" className="font-display text-2xl font-bold tracking-tight">
                    iTalk<span className="text-accent">.</span>
                </Link>
            </header>
            <main className="mx-auto w-full max-w-md grow px-6 py-12">{children}</main>
            <Footer />
        </div>
    );
}

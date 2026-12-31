import Header from "./ui/header";
import Footer from "./ui/footer";
import { LinkButton } from "./ui/button";

const features = [
    { title: "Posts", text: "Text, photos, files, place and mood." },
    { title: "Friends", text: "Search people and build your list." },
    { title: "Chat", text: "Live messages between friends." },
];

export default function Page() {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="grow">
                <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-12 md:py-28">
                    <h1 className="text-5xl font-bold leading-none tracking-tight sm:text-7xl md:col-span-8 md:text-8xl">
                        Talk to the people you know<span className="text-accent">.</span>
                    </h1>
                    <div className="flex flex-col justify-end gap-6 md:col-span-4">
                        <p className="text-lg">
                            Share posts, add friends and chat, all in one place.
                        </p>
                        <LinkButton href="/account/register" variant="primary">
                            Create account
                        </LinkButton>
                    </div>
                </section>
                <ul className="grid border-y border-line md:grid-cols-3">
                    {features.map(({ title, text }, index) => (
                        <li
                            key={title}
                            className="flex flex-col gap-2 border-b border-line p-6 last:border-b-0 md:border-b-0 md:border-r md:last:border-r-0"
                        >
                            <span className="font-display text-sm text-accent">0{index + 1}</span>
                            <h2 className="text-2xl font-bold">{title}</h2>
                            <p className="text-muted">{text}</p>
                        </li>
                    ))}
                </ul>
            </main>
            <Footer />
        </div>
    );
}

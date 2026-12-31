import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Header from "../ui/home/header";
import Footer from "../ui/footer";
import Nav from "../ui/home/nav";
import Post from "../ui/home/post";
import Posts from "../ui/home/posts";
import Conversations from "../ui/chat/conversations";
import { api } from "@/lib/api";

export default async function Page() {
    const session = await getServerSession();
    if (!session) redirect("/");

    const response = await api(`/user/email/${session.user.email}`, session.user.token);
    if (!response.ok) redirect("/account/login");
    const { user } = await response.json();

    return (
        <div className="flex min-h-screen flex-col">
            <Header name={user.name} username={user.username} profile={user.profilePicture} />
            <main className="grid grow lg:grid-cols-12">
                <aside className="border-b border-line lg:col-span-2 lg:border-b-0 lg:border-r">
                    <Nav username={user.username} />
                </aside>
                <section className="flex flex-col gap-6 p-6 lg:col-span-7">
                    <Post profile={user.profilePicture} name={user.name} />
                    <Posts />
                </section>
                <aside className="hidden border-l border-line lg:col-span-3 lg:block">
                    <h2 className="border-b border-line p-4 font-display font-bold">Chats</h2>
                    <Conversations />
                </aside>
            </main>
            <Footer />
        </div>
    );
}

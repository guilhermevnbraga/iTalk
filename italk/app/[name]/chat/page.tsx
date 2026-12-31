import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Header from "@/app/ui/home/header";
import Conversations from "@/app/ui/chat/conversations";
import Chat from "@/app/ui/chat/chat";
import { api } from "@/lib/api";

export default async function Page({ params }: { params: { name: string } }) {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/");

    const { token, email } = session.user;
    const [meResponse, friendResponse] = await Promise.all([
        api(`/user/email/${email}`, token),
        api(`/user/username/${params.name}`, token),
    ]);
    if (!meResponse.ok) redirect("/account/login");
    if (!friendResponse.ok) redirect("/home");

    const { user: me } = await meResponse.json();
    const { user: friend } = await friendResponse.json();

    return (
        <div className="flex h-screen flex-col">
            <Header name={me.name} username={me.username} profile={me.profilePicture} />
            <main className="grid min-h-0 grow md:grid-cols-12">
                <aside className="hidden overflow-y-auto border-r border-line md:col-span-4 md:block lg:col-span-3">
                    <Conversations searchable />
                </aside>
                <div className="min-h-0 md:col-span-8 lg:col-span-9">
                    <Chat friend={friend} token={token} />
                </div>
            </main>
        </div>
    );
}

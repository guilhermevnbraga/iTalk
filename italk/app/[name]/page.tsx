import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Banner from "../ui/profile/banner";
import Header from "../ui/home/header";
import Tabs from "../ui/profile/tabs";
import { api } from "@/lib/api";

export default async function Page({ params }: { params: { name: string } }) {
    const session = await getServerSession(authOptions);
    if (!session) redirect("/");

    const { token, email } = session.user;
    const [profileResponse, meResponse] = await Promise.all([
        api(`/user/username/${params.name}`, token),
        api(`/user/email/${email}`, token),
    ]);
    if (!meResponse.ok) redirect("/account/login");
    if (!profileResponse.ok) redirect("/home");

    const { user: profile } = await profileResponse.json();
    const { user: me } = await meResponse.json();
    const isOwner = profile.username === me.username;

    const friendResponse = await api(`/friend/hasFriend?friendEmail=${profile.email}`, token);
    const { hasFriend } = friendResponse.ok ? await friendResponse.json() : { hasFriend: false };

    return (
        <div className="flex min-h-screen flex-col">
            <Header name={me.name} username={me.username} profile={me.profilePicture} />
            <main className="mx-auto w-full max-w-4xl grow border-x border-line">
                <Banner user={profile} isOwner={isOwner} hasFriend={hasFriend} />
                <Tabs user={profile} isOwner={isOwner} />
            </main>
        </div>
    );
}

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { io } from "socket.io-client";
import { Conversation } from "@/types";

export default function useConversations() {
    const { data: session } = useSession();
    const token = session?.user?.token;
    const [conversations, setConversations] = useState<Conversation[]>([]);

    const load = useCallback(async () => {
        const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/message/conversations`, {
            headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) setConversations((await response.json()).conversations);
    }, [token]);

    useEffect(() => {
        if (!token) return;

        load();
        const socket = io(process.env.NEXT_PUBLIC_DB_URL as string, { auth: { token } });
        socket.on("new_message", load);
        return () => {
            socket.disconnect();
        };
    }, [token, load]);

    return conversations;
}

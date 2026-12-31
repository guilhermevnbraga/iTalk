export interface User {
    id: number;
    name: string;
    username: string;
    email: string;
    profilePicture?: string | null;
    banner?: string | null;
    status?: boolean;
    about?: string | null;
    hasFriend?: boolean;
}

export interface Message {
    id: number;
    senderId: number;
    receiverId: number;
    content: string | null;
    attachment?: string | null;
    reaction?: number | null;
    date: string;
    senderName?: string;
    receiverName?: string;
}

export interface Post {
    id: string;
    userId: number | null;
    message: string;
    locale?: string | null;
    mood?: string | null;
    date: string;
    username: string;
    name: string;
    profilePicture?: string | null;
    pictures: string[];
    attachments: [string, string][];
    likesCount: number;
    commentsCount: number;
    hasLiked: boolean;
}
export interface Comment {
    id: string;
    postId: string;
    userId: number;
    content: string;
    date: string;
    name: string;
    profilePicture: string | null;
}

export interface Conversation {
    friend: User;
    lastMessage: Message | null;
}

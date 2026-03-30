import NextAuth, { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: number;
            token: string;
            username: string;
        } & DefaultSession["user"];
    }

    interface User {
        id: number;
        token: string;
        username: string;
    }
}

declare module "next-auth/jwt" {
    interface JWT {
        id: number;
        backendToken: string;
        username: string;
    }
}

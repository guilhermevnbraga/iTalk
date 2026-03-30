import NextAuth from "next-auth/next";
import CredentialsProvider from "next-auth/providers/credentials";

const handler = NextAuth({
    pages: {
        signIn: "/account/login",
    },
    session: {
        strategy: "jwt",
    },
    providers: [
        CredentialsProvider({
            credentials: {
                email: {},
                password: {},
            },
            async authorize(credentials) {
                try {
                    const response = await fetch(
                        `${process.env.NEXT_PUBLIC_DB_URL}/user/login`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json",
                            },
                            body: JSON.stringify({
                                email: credentials?.email,
                                password: credentials?.password,
                            }),
                            credentials: "include",
                        }
                    );

                    const data = await response.json();
                    if (response.status == 200) {
                        return {
                            id: data.user.id,
                            email: data.user.email,
                            name: data.user.name,
                            username: data.user.username,
                            token: data.token,
                        };
                    }

                    return null;
                } catch (error) {
                    console.error("erro:\n\n", error);
                    return null;
                }
            },
        }),
    ],
    callbacks: {
        async jwt({ token, user }: { token: any; user: any }) {
            if (user) {
                token.id = user.id;
                token.backendToken = user.token;
                token.username = user.username;
            }
            return token;
        },
        async session({ session, token }: { session: any; token: any }) {
            if (session.user) {
                session.user.id = token.id;
                session.user.token = token.backendToken;
                session.user.username = token.username;
            }
            return session;
        },
    },
});

export { handler as GET, handler as POST };

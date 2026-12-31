"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Button from "@/app/ui/button";
import Field from "@/app/ui/field";
import PasswordInput from "@/app/ui/passwordInput";

export default function Page() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const response = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        if (response?.error) return setError("Invalid email or password");
        router.push("/home");
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <h1 className="text-4xl font-bold">Log in</h1>
            <Field
                id="email"
                label="Email"
                type="email"
                placeholder="email@email.com"
                autoComplete="email"
                onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordInput
                id="password"
                label="Password"
                autoComplete="current-password"
                error={error}
                onChange={(e) => setPassword(e.target.value)}
            />
            <Button type="submit" variant="primary">
                Log in
            </Button>
            <Link href="/account/register" className="text-sm underline underline-offset-4 hover:text-accent">
                Don&apos;t have an account yet? Sign up
            </Link>
        </form>
    );
}

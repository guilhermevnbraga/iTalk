"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Button from "@/app/ui/button";
import Field from "@/app/ui/field";
import PasswordInput from "@/app/ui/passwordInput";
import { emailError, passwordError } from "@/lib/validation";

export default function Page() {
    const router = useRouter();
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const [serverError, setServerError] = useState("");

    const errors = {
        firstName: firstName.trim() ? "" : "Enter your first name",
        lastName: lastName.trim() ? "" : "Enter your last name",
        email: email ? emailError(email) : "Enter your email",
        password: password ? passwordError(password) : "Enter a password",
        confirmation: confirmation === password ? "" : "Passwords do not match",
    };
    const shown = (field: keyof typeof errors) => (submitted ? errors[field] : "");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitted(true);
        if (Object.values(errors).some(Boolean)) return;

        const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/user/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                userName: `${firstName.trim()} ${lastName.trim()}`,
                email,
                password,
            }),
        });

        if (response.ok) return router.push("/account/login");
        const { error } = await response.json();
        setServerError(error);
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-6">
            <h1 className="text-4xl font-bold">Sign up</h1>
            <div className="grid grid-cols-2 gap-4">
                <Field
                    id="first-name"
                    label="First name"
                    error={shown("firstName")}
                    onChange={(e) => setFirstName(e.target.value)}
                />
                <Field
                    id="last-name"
                    label="Last name"
                    error={shown("lastName")}
                    onChange={(e) => setLastName(e.target.value)}
                />
            </div>
            <Field
                id="email"
                label="Email"
                type="email"
                placeholder="email@email.com"
                autoComplete="email"
                error={shown("email") || serverError}
                onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordInput
                id="password"
                label="Password"
                autoComplete="new-password"
                error={shown("password")}
                onChange={(e) => setPassword(e.target.value)}
            />
            <PasswordInput
                id="confirmation"
                label="Confirm password"
                autoComplete="new-password"
                error={shown("confirmation")}
                onChange={(e) => setConfirmation(e.target.value)}
            />
            <Button type="submit" variant="primary">
                Sign up
            </Button>
            <Link href="/account/login" className="text-sm underline underline-offset-4 hover:text-accent">
                Already have an account? Log in
            </Link>
        </form>
    );
}

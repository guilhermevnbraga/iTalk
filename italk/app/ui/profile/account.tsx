"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import useApi from "@/lib/useApi";
import { passwordError } from "@/lib/validation";
import { User } from "@/types";
import Button from "../button";
import Field from "../field";
import PasswordInput from "../passwordInput";

export default function Account({ user }: { user: User }) {
    const { request } = useApi();
    const router = useRouter();
    const [firstName, ...rest] = user.name.split(" ");
    const [form, setForm] = useState({
        firstName,
        lastName: rest.join(" "),
        username: user.username,
        password: "",
        npassword: "",
        cpassword: "",
    });
    const [profilePicture, setProfilePicture] = useState<File>();
    const [banner, setBanner] = useState<File>();
    const [serverError, setServerError] = useState("");

    const newPasswordError = passwordError(form.npassword);
    const confirmationError = form.cpassword !== form.npassword ? "Passwords do not match" : "";

    function field(name: keyof typeof form) {
        return {
            value: form[name],
            onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [name]: e.target.value }),
        };
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (newPasswordError || confirmationError) return;

        const formData = new FormData();
        formData.append("name", `${form.firstName.trim()} ${form.lastName.trim()}`.trim());
        formData.append("username", form.username);
        formData.append("password", form.password);
        formData.append("npassword", form.npassword);
        formData.append("cpassword", form.cpassword);
        if (profilePicture) formData.append("profilePicture", profilePicture);
        if (banner) formData.append("banner", banner);

        const response = await request("/user/profile", { method: "PATCH", body: formData });
        if (!response.ok) return setServerError((await response.json()).error);

        setServerError("");
        if (form.username !== user.username) router.push(`/${form.username}`);
        else router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} className="flex max-w-xl flex-col gap-6">
            <div className="grid gap-4 sm:grid-cols-2">
                <Field id="first-name" label="First name" {...field("firstName")} />
                <Field id="last-name" label="Last name" {...field("lastName")} />
            </div>
            <Field id="username" label="Username" {...field("username")} />
            <PasswordInput
                id="password"
                label="Current password"
                autoComplete="current-password"
                error={serverError}
                {...field("password")}
            />
            <PasswordInput
                id="npassword"
                label="New password"
                autoComplete="new-password"
                error={newPasswordError}
                {...field("npassword")}
            />
            <PasswordInput
                id="cpassword"
                label="Confirm new password"
                autoComplete="new-password"
                error={confirmationError}
                {...field("cpassword")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <Field
                    id="profile-picture"
                    label="Profile picture"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfilePicture(e.target.files?.[0])}
                />
                <Field
                    id="banner"
                    label="Banner"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setBanner(e.target.files?.[0])}
                />
            </div>
            <Button type="submit" variant="primary" className="self-start">
                Save
            </Button>
        </form>
    );
}

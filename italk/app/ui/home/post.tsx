"use client";

import { useRef, useState } from "react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Avatar from "../avatar";
import Button from "../button";

interface PostProps {
    profile: string | null;
    name: string;
}

export default function Post({ profile, name }: PostProps) {
    const { data: session } = useSession();
    const router = useRouter();
    const [message, setMessage] = useState("");
    const [locale, setLocale] = useState("");
    const [mood, setMood] = useState("");
    const [pictures, setPictures] = useState<File[]>([]);
    const [attachments, setAttachments] = useState<File[]>([]);
    const picturesInput = useRef<HTMLInputElement>(null);
    const attachmentsInput = useRef<HTMLInputElement>(null);

    function addFiles(files: FileList | null, current: File[], set: (files: File[]) => void) {
        if (files) set([...current, ...Array.from(files)]);
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!message.trim()) return;

        const formData = new FormData();
        formData.append("message", message);
        if (locale) formData.append("locale", locale);
        if (mood) formData.append("mood", mood);
        pictures.forEach((picture) => formData.append("pictures", picture));
        attachments.forEach((attachment) => formData.append("attachments", attachment));

        const response = await fetch(`${process.env.NEXT_PUBLIC_DB_URL}/post/create`, {
            method: "POST",
            headers: { Authorization: `Bearer ${session?.user?.token}` },
            body: formData,
        });
        if (!response.ok) return;

        setMessage("");
        setLocale("");
        setMood("");
        setPictures([]);
        setAttachments([]);
        router.refresh();
    }

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 border border-line p-4">
            <div className="flex items-center gap-3">
                <Avatar name={name} src={profile} size={40} />
                <span className="font-bold">{name}</span>
            </div>
            <textarea
                aria-label="Post message"
                rows={3}
                value={message}
                placeholder="What's on your mind?"
                className="w-full resize-none border border-line bg-surface p-3 placeholder:text-muted"
                onChange={(e) => setMessage(e.target.value)}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <input
                    aria-label="Place"
                    placeholder="Place"
                    value={locale}
                    className="border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onChange={(e) => setLocale(e.target.value)}
                />
                <input
                    aria-label="Mood"
                    placeholder="Mood"
                    value={mood}
                    className="border border-line bg-surface px-3 py-2 placeholder:text-muted"
                    onChange={(e) => setMood(e.target.value)}
                />
            </div>
            {pictures.length > 0 && (
                <ul className="grid grid-cols-3 gap-2">
                    {pictures.map((picture, index) => (
                        <li key={`${picture.name}-${index}`}>
                            <button
                                type="button"
                                title="Remove picture"
                                onClick={() => setPictures(pictures.filter((_, i) => i !== index))}
                            >
                                <Image
                                    src={URL.createObjectURL(picture)}
                                    alt={picture.name}
                                    width={200}
                                    height={200}
                                    className="aspect-square border border-line object-cover"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            {attachments.length > 0 && (
                <ul className="flex flex-col gap-1 text-sm">
                    {attachments.map((attachment, index) => (
                        <li key={`${attachment.name}-${index}`}>
                            <button
                                type="button"
                                title="Remove file"
                                className="underline underline-offset-4 hover:text-accent"
                                onClick={() => setAttachments(attachments.filter((_, i) => i !== index))}
                            >
                                {attachment.name}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                    <Button type="button" onClick={() => picturesInput.current?.click()}>
                        Photos
                    </Button>
                    <Button type="button" onClick={() => attachmentsInput.current?.click()}>
                        Files
                    </Button>
                    <input
                        ref={picturesInput}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={(e) => addFiles(e.target.files, pictures, setPictures)}
                    />
                    <input
                        ref={attachmentsInput}
                        type="file"
                        multiple
                        hidden
                        onChange={(e) => addFiles(e.target.files, attachments, setAttachments)}
                    />
                </div>
                <Button type="submit" variant="primary" disabled={!message.trim()}>
                    Share
                </Button>
            </div>
        </form>
    );
}

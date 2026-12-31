"use client";

import { useState } from "react";
import Field from "./field";

type PasswordInputProps = Omit<React.ComponentProps<typeof Field>, "type">;

export default function PasswordInput(props: PasswordInputProps) {
    const [visible, setVisible] = useState(false);

    return (
        <div className="relative">
            <Field type={visible ? "text" : "password"} {...props} />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                className="absolute right-3 top-0 text-xs font-bold uppercase tracking-wider hover:text-accent"
            >
                {visible ? "Hide" : "Show"}
            </button>
        </div>
    );
}

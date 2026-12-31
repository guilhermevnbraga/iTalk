import Link from "next/link";

type Variant = "primary" | "outline" | "danger";

const variants: Record<Variant, string> = {
    primary:
        "border-accent bg-accent text-accent-ink hover:border-ink hover:bg-ink hover:text-paper",
    outline: "border-ink hover:bg-ink hover:text-paper",
    danger: "border-accent text-accent hover:bg-accent hover:text-accent-ink",
};

export function buttonClass(variant: Variant = "outline") {
    return `inline-flex items-center justify-center gap-2 border px-4 py-2 font-display text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-40 ${variants[variant]}`;
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
}

export default function Button({ variant, className = "", ...props }: ButtonProps) {
    return <button className={`${buttonClass(variant)} ${className}`} {...props} />;
}

export function LinkButton({
    variant,
    ...props
}: React.ComponentProps<typeof Link> & { variant?: Variant }) {
    return <Link className={buttonClass(variant)} {...props} />;
}

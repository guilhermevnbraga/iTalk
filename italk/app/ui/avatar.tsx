import Image from "next/image";

interface AvatarProps {
    name: string;
    src?: string | null;
    size?: number;
}

export default function Avatar({ name, src, size = 40 }: AvatarProps) {
    if (src) {
        return (
            <Image
                src={`data:image/jpeg;base64,${src}`}
                alt={name}
                width={size}
                height={size}
                style={{ width: size, height: size }}
                className="shrink-0 border border-line object-cover"
            />
        );
    }

    return (
        <span
            aria-hidden
            style={{ width: size, height: size, fontSize: size / 2.5 }}
            className="flex shrink-0 items-center justify-center border border-line bg-surface font-display font-bold uppercase"
        >
            {name.charAt(0)}
        </span>
    );
}

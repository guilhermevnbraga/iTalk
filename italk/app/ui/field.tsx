interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

export default function Field({ label, error, id, ...props }: FieldProps) {
    return (
        <div className="flex flex-col gap-1">
            <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider">
                {label}
            </label>
            <input
                id={id}
                aria-invalid={Boolean(error)}
                className="w-full border border-line bg-surface px-3 py-2 placeholder:text-muted aria-[invalid=true]:border-accent"
                {...props}
            />
            {error && <span className="text-sm text-accent">{error}</span>}
        </div>
    );
}

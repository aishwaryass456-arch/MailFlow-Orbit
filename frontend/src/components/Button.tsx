import type { ButtonHTMLAttributes } from "react";
import { LoaderCircle } from "lucide-react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "danger";
    loading?: boolean;
}

const Button = ({
    children,
    variant = "primary",
    loading = false,
    disabled,
    className = "",
    type = "button",
    ...props
}: ButtonProps) => {
    return (
        <button
            {...props}
            type={type}
            className={`btn btn-${variant} ${className}`}
            disabled={disabled || loading}
        >
            {loading ? (
                <>
                    <LoaderCircle
                        size={18}
                        className="spinner"
                    />
                    Please wait...
                </>
            ) : (
                children
            )}
        </button>
    );
};

export default Button;
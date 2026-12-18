import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string;
}

const Input = ({
    label,
    error,
    className = "",
    ...props
}: InputProps) => {
    return (
        <div className="input-group">

            <label className="input-label">
                {label}

                <input
                    {...props}
                    className={`form-input ${className} ${error ? "input-error" : ""}`}
                />
            </label>

            {error && (
                <span className="error-text">
                    {error}
                </span>
            )}

        </div>
    );
};

export default Input;
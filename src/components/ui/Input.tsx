import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", label, error, helperText, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-semibold uppercase tracking-wider text-charcoal/80"
          >
            {label}
          </label>
        )}
        <input
          id={inputId}
          type={type}
          ref={ref}
          className={cn(
            "flex h-11 w-full rounded-sm border border-border bg-white px-3.5 py-2 text-sm text-charcoal placeholder:text-stone-muted transition-colors duration-150 focus:border-charcoal focus:outline-none focus:ring-1 focus:ring-charcoal disabled:cursor-not-allowed disabled:opacity-50",
            error && "border-rose-600 focus:border-rose-600 focus:ring-rose-600",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-rose-700 font-medium">{error}</p>}
        {helperText && !error && (
          <p className="text-xs text-stone-muted">{helperText}</p>
        )}
      </div>
    );
  }
);
Input.displayName = "Input";

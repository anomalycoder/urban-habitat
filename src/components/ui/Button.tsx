import * as React from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "editorial" | "terracotta";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      children,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-charcoal focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none select-none";

    const variants = {
      primary:
        "bg-charcoal text-parchment hover:bg-[#2A2A2A] shadow-sm active:scale-[0.99]",
      secondary:
        "bg-light-grey text-charcoal hover:bg-warm-stone hover:text-charcoal active:scale-[0.99]",
      outline:
        "border border-charcoal/20 bg-transparent text-charcoal hover:border-charcoal hover:bg-charcoal/5 active:scale-[0.99]",
      ghost:
        "bg-transparent text-charcoal hover:bg-charcoal/5",
      editorial:
        "bg-transparent text-charcoal border-b border-charcoal rounded-none px-0 hover:text-terracotta hover:border-terracotta tracking-wider uppercase text-xs pb-0.5",
      terracotta:
        "bg-terracotta text-white hover:bg-terracotta-dark shadow-sm active:scale-[0.99]",
    };

    const sizes = {
      sm: "h-9 px-3.5 text-xs tracking-wider uppercase rounded-sm",
      md: "h-11 px-6 text-xs tracking-wider uppercase rounded-sm",
      lg: "h-14 px-8 text-sm tracking-wider uppercase rounded-sm",
      icon: "h-10 w-10 p-2 rounded-sm",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      >
        {isLoading ? (
          <span className="flex items-center gap-2">
            <svg
              className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              ></circle>
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
            Loading...
          </span>
        ) : (
          children
        )}
      </button>
    );
  }
);
Button.displayName = "Button";

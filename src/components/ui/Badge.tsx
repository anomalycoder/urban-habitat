import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "neutral" | "terracotta" | "stone" | "dark" | "outline";
  className?: string;
}

export function Badge({ children, variant = "neutral", className }: BadgeProps) {
  const variants = {
    neutral: "bg-light-grey text-charcoal border border-border/80",
    terracotta: "bg-terracotta/10 text-terracotta border border-terracotta/20",
    stone: "bg-warm-stone/20 text-charcoal border border-warm-stone/40",
    dark: "bg-charcoal text-parchment",
    outline: "border border-charcoal/30 text-charcoal bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium tracking-wider uppercase rounded-sm select-none",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}

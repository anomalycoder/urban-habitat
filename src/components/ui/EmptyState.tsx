import React from "react";
import { PackageOpen } from "lucide-react";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = <PackageOpen className="h-10 w-10 text-warm-stone stroke-[1.2]" />,
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border border-dashed border-border bg-white rounded-sm my-8">
      <div className="mb-4">{icon}</div>
      <h3 className="font-serif text-xl text-charcoal mb-2 font-normal">{title}</h3>
      <p className="text-xs text-stone-muted max-w-sm mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button variant="outline" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

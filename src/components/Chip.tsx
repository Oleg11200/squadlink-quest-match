import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function Chip({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "border-primary bg-primary/15 text-primary shadow-glow"
          : "border-border bg-secondary/60 text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

export function Tag({ children, tone = "default" }: { children: ReactNode; tone?: "default" | "cyan" | "pink" | "lime" }) {
  const tones = {
    default: "border-border bg-secondary/70 text-foreground",
    cyan: "border-primary/40 bg-primary/10 text-primary",
    pink: "border-neon-pink/40 bg-neon-pink/10 text-neon-pink",
    lime: "border-neon-lime/40 bg-neon-lime/10 text-neon-lime",
  };
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium", tones[tone])}>
      {children}
    </span>
  );
}

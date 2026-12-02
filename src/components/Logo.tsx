import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <img src="/favicon.svg" alt="" width={32} height={32} className="size-8 rounded-lg" />
      <span className="font-display text-xl font-bold tracking-wide">
        Team<span className="text-neon">Finder</span>
      </span>
    </span>
  );
}

import { useQuery } from "@tanstack/react-query";

import { avatarUrlQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const TONES = [
  "bg-primary/20 text-primary",
  "bg-neon-pink/20 text-neon-pink",
  "bg-neon-lime/20 text-neon-lime",
];

export function PlayerAvatar({
  path,
  name,
  className,
}: {
  path: string | null;
  name: string;
  className?: string;
}) {
  const { data: url } = useQuery({ ...avatarUrlQuery(path ?? ""), enabled: !!path });
  const initials = name.trim().slice(0, 2).toUpperCase() || "?";
  let hash = 0;
  for (const ch of name) hash = (hash + ch.charCodeAt(0)) % TONES.length;
  return (
    <span
      className={cn(
        "inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-border font-display text-base font-bold",
        TONES[hash],
        className,
      )}
    >
      {url ? (
        <img src={url} alt={`${name}'s avatar`} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initials}</span>
      )}
    </span>
  );
}

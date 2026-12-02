import { Gamepad2, Globe2, Languages, Mic, MicOff, X, Zap } from "lucide-react";

import { Tag } from "@/components/Chip";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { labelFor, PLATFORMS, PLAY_STYLES } from "@/lib/options";
import type { Profile } from "@/lib/queries";

export function PlayerCard({
  player,
  disabled,
  onTeamUp,
  onSkip,
}: {
  player: Profile;
  disabled: boolean;
  onTeamUp: () => void;
  onSkip: () => void;
}) {
  return (
    <article
      aria-label={player.nickname}
      className="rounded-3xl border border-border bg-card/90 p-4 shadow-lg backdrop-blur"
    >
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
        <PlayerAvatar path={player.avatar_url} name={player.nickname} className="size-16 text-xl" />
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold">{player.nickname}</h2>
          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Globe2 className="size-3.5 shrink-0" />
            {[player.region, player.timezone.replace(/_/g, " ")].filter(Boolean).join(" · ") || "Worldwide"}
          </p>
        </div>
      </div>

      {player.bio && <p className="mt-3 text-sm text-muted-foreground">{player.bio}</p>}

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Tag tone="cyan">
          <Gamepad2 className="size-3.5" />
          {labelFor(PLATFORMS, player.platform)}
        </Tag>
        {player.mic === "mic_on" ? (
          <Tag tone="lime">
            <Mic className="size-3.5" />
            Mic On
          </Tag>
        ) : (
          <Tag>
            <MicOff className="size-3.5" />
            Chill No Mic
          </Tag>
        )}
        <Tag>{labelFor(PLAY_STYLES, player.play_style)}</Tag>
        {player.is_demo && <Tag>Sample player</Tag>}
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
        <Languages className="size-3.5 shrink-0" />
        {player.languages.join(", ") || "—"}
      </p>

      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Games">
        {player.games.map((game) => (
          <li key={game}>
            <Tag tone="pink">{game}</Tag>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] gap-3">
        <button
          type="button"
          disabled={disabled}
          onClick={onSkip}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl border border-border bg-secondary/70 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
        >
          <X className="size-4" />
          Skip
        </button>
        <button
          type="button"
          disabled={disabled}
          onClick={onTeamUp}
          className="inline-flex h-12 items-center justify-center gap-1.5 rounded-2xl bg-neon font-display text-base font-bold text-primary-foreground shadow-glow disabled:opacity-50"
        >
          <Zap className="size-4" />
          Team Up
        </button>
      </div>
    </article>
  );
}

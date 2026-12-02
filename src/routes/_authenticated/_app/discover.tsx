import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PlayerAvatar } from "@/components/PlayerAvatar";
import { PlayerCard } from "@/components/PlayerCard";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { pageHead } from "@/lib/head";
import { LANGUAGES, MIC_OPTIONS, PLATFORMS } from "@/lib/options";
import {
  discoverQuery,
  myProfileQuery,
  recordSwipe,
  type DiscoverFilters,
  type Profile,
} from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_app/discover")({
  validateSearch: (s: Record<string, unknown>): DiscoverFilters => {
    const out: DiscoverFilters = {};
    const game = s["game"];
    const lang = s["lang"];
    const platform = s["platform"];
    const mic = s["mic"];
    if (typeof game === "string" && game.trim()) out.game = game.slice(0, 40);
    if (typeof lang === "string" && lang) out.lang = lang.slice(0, 40);
    if (typeof platform === "string" && PLATFORMS.some((p) => p.value === platform)) out.platform = platform;
    if (typeof mic === "string" && MIC_OPTIONS.some((m) => m.value === mic)) out.mic = mic;
    return out;
  },
  head: () => pageHead("Discover — TeamFinder", "Browse players and team up."),
  component: DiscoverPage,
});

const filterSelect =
  "h-10 shrink-0 rounded-full border border-input bg-secondary/70 px-3 text-sm font-medium text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function DiscoverPage() {
  const { userId } = Route.useRouteContext();
  const filters = Route.useSearch();
  const navigate = Route.useNavigate();
  const queryClient = useQueryClient();
  const [gameText, setGameText] = useState(filters.game ?? "");
  const [squad, setSquad] = useState<{ player: Profile; matchId: string } | null>(null);

  const setFilter = (key: keyof DiscoverFilters, value: string) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: DiscoverFilters = { ...prev };
        if (value) next[key] = value;
        else delete next[key];
        return next;
      },
    });

  // Typing in the game search updates the feed shortly after the player stops typing.
  useEffect(() => {
    const trimmed = gameText.trim();
    if (trimmed === (filters.game ?? "")) return;
    const timer = setTimeout(() => setFilter("game", trimmed), 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameText]);

  const feedOptions = discoverQuery(userId, filters);
  const feed = useQuery(feedOptions);
  const me = useQuery(myProfileQuery(userId));

  const swipe = useMutation({
    mutationFn: ({ player, action }: { player: Profile; action: "team_up" | "skip" }) =>
      recordSwipe(userId, player.id, action),
    onSuccess: (matchId, { player }) => {
      queryClient.setQueriesData<Profile[]>({ queryKey: ["discover", userId] }, (old) =>
        old?.filter((p) => p.id !== player.id),
      );
      if (matchId) {
        setSquad({ player, matchId });
        void queryClient.invalidateQueries({ queryKey: ["matches"] });
      }
    },
    onError: () => toast.error("That didn't go through. Please try again."),
  });

  const hasFilters = !!(filters.game || filters.lang || filters.platform || filters.mic);
  const players = feed.data ?? [];

  return (
    <main>
      <div className="sticky top-0 z-30 border-b border-border bg-background/85 px-4 pt-4 pb-3 backdrop-blur-lg">
        <h1 className="text-2xl font-bold">
          Discover <span className="text-neon">players</span>
        </h1>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search by game"
            placeholder="Search by game…"
            value={gameText}
            onChange={(e) => setGameText(e.target.value)}
            maxLength={40}
            className="h-11 rounded-full bg-secondary/70 pl-9"
          />
        </div>
        <div className="no-scrollbar -mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4">
          <select aria-label="Language" className={filterSelect} value={filters.lang ?? ""} onChange={(e) => setFilter("lang", e.target.value)}>
            <option value="">Any language</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
          <select aria-label="Platform" className={filterSelect} value={filters.platform ?? ""} onChange={(e) => setFilter("platform", e.target.value)}>
            <option value="">Any platform</option>
            {PLATFORMS.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
          <select aria-label="Mic" className={filterSelect} value={filters.mic ?? ""} onChange={(e) => setFilter("mic", e.target.value)}>
            <option value="">Any mic</option>
            {MIC_OPTIONS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-4 px-4 pt-4">
        {feed.isPending &&
          [0, 1].map((i) => <div key={i} className="h-64 animate-pulse rounded-3xl border border-border bg-card/60" />)}
        {feed.isError && (
          <div className="rounded-3xl border border-border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">We couldn't load players right now.</p>
            <button type="button" className="mt-3 font-semibold text-primary" onClick={() => void feed.refetch()}>
              Try again
            </button>
          </div>
        )}
        {feed.isSuccess && players.length === 0 && (
          <div className="rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
            <h2 className="text-lg font-bold">{hasFilters ? "No players match these filters" : "You've seen everyone for now"}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {hasFilters ? "Try a different game or loosen a filter." : "Check back soon — new players join all the time."}
            </p>
            {hasFilters && (
              <button
                type="button"
                className="mt-4 font-semibold text-primary"
                onClick={() => {
                  setGameText("");
                  void navigate({ to: ".", replace: true, search: {} });
                }}
              >
                Clear filters
              </button>
            )}
          </div>
        )}
        {players.map((player) => (
          <PlayerCard
            key={player.id}
            player={player}
            disabled={swipe.isPending}
            onTeamUp={() => swipe.mutate({ player, action: "team_up" })}
            onSkip={() => swipe.mutate({ player, action: "skip" })}
          />
        ))}
      </div>

      <Dialog open={!!squad} onOpenChange={(open) => !open && setSquad(null)}>
        <DialogContent className="max-w-sm rounded-3xl border-primary/40 text-center shadow-glow-pink">
          {squad && (
            <>
              <div className="flex animate-squad-pop items-center justify-center gap-2 pt-2">
                <PlayerAvatar path={me.data?.avatar_url ?? null} name={me.data?.nickname ?? "You"} className="size-20 border-primary text-2xl shadow-glow" />
                <span className="flex size-10 items-center justify-center rounded-full bg-neon text-primary-foreground">
                  <Zap className="size-5" />
                </span>
                <PlayerAvatar path={squad.player.avatar_url} name={squad.player.nickname} className="size-20 border-neon-pink text-2xl shadow-glow-pink" />
              </div>
              <DialogTitle className="font-display text-3xl font-bold text-neon">Squad Formed!</DialogTitle>
              <DialogDescription>
                You and {squad.player.nickname} both want to team up. Say hi and get in the game.
              </DialogDescription>
              <Link
                to="/chat/$matchId"
                params={{ matchId: squad.matchId }}
                className="inline-flex h-12 items-center justify-center rounded-2xl bg-neon font-display text-base font-bold text-primary-foreground"
              >
                Send a message
              </Link>
              <button type="button" className="text-sm font-semibold text-muted-foreground" onClick={() => setSquad(null)}>
                Keep browsing
              </button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </main>
  );
}

import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { PlayerAvatar } from "@/components/PlayerAvatar";
import { pageHead } from "@/lib/head";
import { matchesQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/_app/matches")({
  head: () => pageHead("Matches — TeamFinder", "Your squads and chats."),
  component: MatchesPage,
});

function timeLabel(iso: string): string {
  const date = new Date(iso);
  const sameDay = date.toDateString() === new Date().toDateString();
  return sameDay
    ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    : date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function MatchesPage() {
  const { userId } = Route.useRouteContext();
  const matches = useQuery(matchesQuery(userId));

  return (
    <main className="px-4 pt-4">
      <h1 className="text-2xl font-bold">
        Your <span className="text-neon">squads</span>
      </h1>

      {matches.isPending && (
        <div className="mt-4 space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-[4.5rem] animate-pulse rounded-2xl border border-border bg-card/60" />
          ))}
        </div>
      )}
      {matches.isError && (
        <p className="mt-6 text-sm text-muted-foreground">
          We couldn't load your squads.{" "}
          <button type="button" className="font-semibold text-primary" onClick={() => void matches.refetch()}>
            Try again
          </button>
        </p>
      )}
      {matches.isSuccess && matches.data.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-border bg-card/60 p-8 text-center">
          <h2 className="text-lg font-bold">No squads yet</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Tap Team Up on players you like. When they team up back, your chat opens here.
          </p>
          <Link to="/discover" className="mt-4 inline-block font-semibold text-primary">
            Find players
          </Link>
        </div>
      )}

      <ul className="mt-4 space-y-3">
        {(matches.data ?? []).map(({ match, other, lastMessage }) => {
          const name = other?.nickname ?? "Player";
          return (
            <li key={match.id}>
              <Link
                to="/chat/$matchId"
                params={{ matchId: match.id }}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-2xl border border-border bg-card/90 p-3 transition-colors hover:border-primary/50"
              >
                <PlayerAvatar path={other?.avatar_url ?? null} name={name} className="size-14" />
                <div className="min-w-0">
                  <p className="truncate font-display text-base font-semibold">{name}</p>
                  <p className={`truncate text-sm ${lastMessage ? "text-muted-foreground" : "text-neon-lime"}`}>
                    {lastMessage
                      ? `${lastMessage.sender_id === userId ? "You: " : ""}${lastMessage.body}`
                      : "Squad formed — say hi!"}
                  </p>
                </div>
                <span className="text-xs text-muted-foreground">
                  {timeLabel(lastMessage?.created_at ?? match.created_at)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { Filter, MessagesSquare, Zap } from "lucide-react";
import { useEffect, useState } from "react";

import { Logo } from "@/components/Logo";
import { supabase } from "@/integrations/supabase/client";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TeamFinder — Find teammates for any online game" },
      {
        name: "description",
        content:
          "Match with gamers worldwide by game, language, platform and mic preference. Team up, form a squad and chat.",
      },
      { property: "og:title", content: "TeamFinder — Find teammates for any online game" },
      {
        property: "og:description",
        content: "Match with gamers worldwide by game, language, platform and mic preference.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const FEATURES = [
  { icon: Filter, title: "Filter your way", text: "Game, language, platform and mic — find players who fit." },
  { icon: Zap, title: "Team Up or Skip", text: "When you both tap Team Up, your squad is formed." },
  { icon: MessagesSquare, title: "Chat instantly", text: "Message your squad and copy their Discord, Steam or game ID." },
];

function Index() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSignedIn(!!data.session));
  }, []);

  return (
    <main className="min-h-dvh bg-arena">
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 py-8">
        <Logo />
        <div className="flex flex-1 flex-col justify-center py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-neon-lime">
            Any game · Any platform · Worldwide
          </p>
          <h1 className="mt-4 text-5xl font-bold leading-[1.05]">
            Never queue <span className="text-neon">solo</span> again.
          </h1>
          <p className="mt-4 text-base text-muted-foreground">
            Find teammates who speak your language, play on your platform and match your vibe.
          </p>
          <Link
            to={signedIn ? "/discover" : "/auth"}
            className="mt-8 inline-flex h-14 items-center justify-center rounded-2xl bg-neon font-display text-lg font-bold text-primary-foreground shadow-glow-pink"
          >
            {signedIn ? "Open TeamFinder" : "Find teammates"}
          </Link>
          <ul className="mt-10 space-y-3">
            {FEATURES.map(({ icon: Icon, title, text }) => (
              <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-2xl border border-border bg-card/70 p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <h2 className="text-base font-semibold">{title}</h2>
                  <p className="text-sm text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}

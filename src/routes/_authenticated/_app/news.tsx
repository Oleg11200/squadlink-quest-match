import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Flame, Sparkles, ExternalLink, Calendar, Gamepad2 } from "lucide-react";

import { gamingNewsQuery, type GamingNewsItem } from "@/lib/queries";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/_app/news")({
  component: NewsPage,
});

const CATEGORIES = ["Все", "Релиз", "DLC", "Патч"] as const;

const FALLBACK_NEWS: GamingNewsItem[] = [
  {
    id: "demo-1",
    title: "Крупное сюжетное DLC: Новая зона и кооперативные рейды",
    summary:
      "Разработчики представили расширение с новой сюжетной веткой на 15 часов, кибер-имплантами и режимом для отряда из 3 игроков.",
    category: "DLC",
    game_title: "Cyberpunk 2077: Phantom Expansion",
    cover_url: "https://unsplash.com",
    source_url: null,
    published_at: new Date().toISOString(),
  },
  {
    id: "demo-2",
    title: "Релиз нового тактического шутера с кроссплеем",
    summary:
      "Открыты рейтинговые серверы первого сезона. Идеальный повод собрать постоянный сквад и протестировать новые карты.",
    category: "Релиз",
    game_title: "Neon Vanguard",
    cover_url: "https://unsplash.com",
    source_url: null,
    published_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: "demo-3",
    title: "Патч 4.2: Ребаланс классов и голосовой чат в лобби",
    summary:
      "Обновление ускоряет подбор тиммейтов, добавляет новые облики и улучшает стабильность соединения в рейтинговых матчах.",
    category: "Патч",
    game_title: "Apex / Valorant / CS2",
    cover_url: "https://unsplash.com",
    source_url: null,
    published_at: new Date(Date.now() - 172800000).toISOString(),
  },
];

function NewsPage() {
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>("Все");
  const { data: dbNews } = useQuery(gamingNewsQuery());

  const newsList = dbNews && dbNews.length > 0 ? dbNews : FALLBACK_NEWS;
  const filtered =
    selectedCategory === "Все"
      ? newsList
      : newsList.filter((item) => item.category.toLowerCase() === selectedCategory.toLowerCase());

  return (
    <div className="mx-auto max-w-md px-4 pt-5 pb-28">
      {/* Шапка раздела */}
      <header className="mb-5 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Flame className="size-5 text-neon-pink drop-shadow-[0_0_8px_var(--neon-pink)]" />
            <h1 className="text-2xl font-bold tracking-wider text-neon">ИНФО-ПУЛЬС</h1>
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Свежие релизы, DLC и обновления для твоего сквада
          </p>
        </div>
        <div className="cyber-glass rounded-full px-3 py-1 text-[11px] font-semibold text-primary">
          LIVE FEED
        </div>
      </header>

      {/* Фильтры категорий */}
      <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto pb-1">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-1.5 font-display text-xs font-semibold uppercase tracking-wider transition-all ${
                active
                  ? "bg-primary text-primary-foreground shadow-[0_0_16px_var(--primary)]"
                  : "cyber-glass text-muted-foreground hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Лента карточек */}
      <div className="space-y-4">
        {filtered.map((item) => (
          <article key={item.id} className="cyber-card overflow-hidden rounded-2xl">
            {item.cover_url && (
              <div className="relative h-44 w-full overflow-hidden">
                <img
                  src={item.cover_url}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <Badge className="border-none bg-neon-pink px-2.5 py-0.5 font-display text-[11px] font-bold uppercase text-white shadow-[0_0_12px_var(--neon-pink)]">
                    <Sparkles className="mr-1 size-3" />
                    {item.category}
                  </Badge>
                </div>
                <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Gamepad2 className="size-3.5" />
                  <span>{item.game_title}</span>
                </div>
              </div>
            )}

            <div className="p-4">
              <h2 className="text-base font-bold leading-snug text-foreground">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{item.summary}</p>

              <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-primary" />
                  {new Date(item.published_at).toLocaleDateString("ru-RU", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>

                {item.source_url && (
                  <a
                    href={item.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 font-semibold text-primary hover:underline"
                  >
                    Подробнее <ExternalLink className="size-3" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

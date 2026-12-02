import { Plus, X } from "lucide-react";
import { useState } from "react";

import { Chip } from "@/components/Chip";
import { Input } from "@/components/ui/input";
import { addGameTag, MAX_GAMES, normalizeGameTag, POPULAR_GAMES, removeGameTag } from "@/lib/options";

export function GameSelector({
  value,
  onChange,
}: {
  value: string[];
  onChange: (games: string[]) => void;
}) {
  const [text, setText] = useState("");
  const typed = normalizeGameTag(text);
  const has = (game: string) => value.some((g) => g.toLowerCase() === game.toLowerCase());
  const suggestions = POPULAR_GAMES.filter(
    (g) => !typed || g.toLowerCase().includes(typed.toLowerCase()),
  );

  const addTyped = () => {
    if (!typed) return;
    onChange(addGameTag(value, typed));
    setText("");
  };

  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Your games">
          {value.map((game) => (
            <li key={game}>
              <span className="inline-flex items-center gap-1 rounded-full border border-neon-pink/50 bg-neon-pink/10 py-1 pl-3 pr-1 text-sm font-medium text-neon-pink">
                {game}
                <button
                  type="button"
                  aria-label={`Remove ${game}`}
                  onClick={() => onChange(removeGameTag(value, game))}
                  className="rounded-full p-1 hover:bg-neon-pink/20"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addTyped();
            }
          }}
          maxLength={40}
          aria-label="Game name"
          placeholder="Search or type any game…"
          className="h-11"
        />
        <button
          type="button"
          onClick={addTyped}
          disabled={!typed || has(typed) || value.length >= MAX_GAMES}
          className="inline-flex h-11 items-center gap-1 rounded-md border border-primary/50 bg-primary/10 px-3 text-sm font-semibold text-primary disabled:opacity-40"
        >
          <Plus className="size-4" /> Add
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((game) => (
          <Chip
            key={game}
            selected={has(game)}
            onClick={() => onChange(has(game) ? removeGameTag(value, game) : addGameTag(value, game))}
          >
            {game}
          </Chip>
        ))}
        {suggestions.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Not in the popular list — tap Add to use “{typed}” as your own tag.
          </p>
        )}
      </div>
    </div>
  );
}

import { describe, expect, it } from "vitest";

import { addGameTag, MAX_GAMES, removeGameTag } from "@/lib/options";

describe("game selector tags", () => {
  it("accepts any custom game name, cleaned up", () => {
    expect(addGameTag([], "  My   Indie  Game ")).toEqual(["My Indie Game"]);
  });

  it("uses the popular game's spelling when the typed name matches one", () => {
    expect(addGameTag([], "fortnite")).toEqual(["Fortnite"]);
  });

  it("does not add the same game twice, whatever the capitalisation", () => {
    expect(addGameTag(["Valorant"], " valorant ")).toEqual(["Valorant"]);
  });

  it("ignores empty input", () => {
    expect(addGameTag(["Valorant"], "   ")).toEqual(["Valorant"]);
  });

  it("stops at the maximum number of games", () => {
    const full = Array.from({ length: MAX_GAMES }, (_, i) => `Game ${i}`);
    expect(addGameTag(full, "One More")).toHaveLength(MAX_GAMES);
  });

  it("removes a tag", () => {
    expect(removeGameTag(["Valorant", "Dota 2"], "valorant")).toEqual(["Dota 2"]);
  });
});

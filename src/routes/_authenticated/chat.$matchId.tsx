import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Copy, SendHorizontal } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";

import { PlayerAvatar } from "@/components/PlayerAvatar";
import { useTableInserts } from "@/hooks/use-table-inserts";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/head";
import { chatQuery, messagesQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/chat/$matchId")({
  head: () => pageHead("Chat — TeamFinder", "Chat with your squad."),
  component: ChatPage,
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function ChatPage() {
  const { matchId } = Route.useParams();
  const { userId } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const valid = UUID.test(matchId);
  const chat = useQuery({ ...chatQuery(matchId, userId), enabled: valid });
  const messages = useQuery({ ...messagesQuery(matchId), enabled: valid && !!chat.data });
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useTableInserts("messages", valid ? `match_id=eq.${matchId}` : null, () => {
    void queryClient.invalidateQueries({ queryKey: ["messages", matchId] });
  });

  const count = messages.data?.length ?? 0;
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [count]);

  const send = useMutation({
    mutationFn: async (body: string) => {
      const { error } = await supabase.from("messages").insert({ match_id: matchId, sender_id: userId, body });
      if (error) throw error;
    },
    onSuccess: () => {
      setText("");
      void queryClient.invalidateQueries({ queryKey: ["messages", matchId] });
      void queryClient.invalidateQueries({ queryKey: ["matches"] });
    },
    onError: () => toast.error("Message not sent. Please try again."),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const body = text.trim();
    if (!body || send.isPending) return;
    send.mutate(body.slice(0, 2000));
  };

  const copy = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`);
    } catch {
      toast.error(`Couldn't copy. ${label}: ${value}`);
    }
  };

  if (!valid || (chat.isSuccess && !chat.data)) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
        <h1 className="text-2xl font-bold">Chat not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">This squad doesn't exist or isn't yours.</p>
        <Link to="/matches" className="mt-4 font-semibold text-primary">
          Back to matches
        </Link>
      </main>
    );
  }

  const name = chat.data?.other?.nickname ?? "Player";
  const contacts = chat.data?.contacts;
  const ids = [
    { label: "Discord", value: contacts?.discord ?? "" },
    { label: "Steam", value: contacts?.steam ?? "" },
    { label: "Game ID", value: contacts?.game_id ?? "" },
  ].filter((id) => id.value);

  return (
    <main className="mx-auto flex h-dvh max-w-md flex-col bg-arena">
      <header className="border-b border-border bg-background/85 px-3 pt-3 pb-2.5 backdrop-blur-lg">
        <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3">
          <Link to="/matches" aria-label="Back to matches" className="rounded-full p-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-5" />
          </Link>
          <PlayerAvatar path={chat.data?.other?.avatar_url ?? null} name={name} className="size-10 rounded-xl text-sm" />
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold">{name}</h1>
            <p className="truncate text-xs text-muted-foreground">{chat.data?.other?.games.slice(0, 3).join(" · ")}</p>
          </div>
        </div>
        {chat.isSuccess && (
          <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto">
            {ids.map((id) => (
              <button
                key={id.label}
                type="button"
                onClick={() => void copy(id.label, id.value)}
                aria-label={`Copy ${id.label}: ${id.value}`}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary"
              >
                <Copy className="size-3.5" />
                {id.label}: <span className="font-normal text-foreground">{id.value}</span>
              </button>
            ))}
            {ids.length === 0 && (
              <p className="text-xs text-muted-foreground">{name} hasn't added a Discord, Steam or game ID yet.</p>
            )}
          </div>
        )}
      </header>

      <div className="flex-1 overflow-y-auto px-4 py-4" role="log" aria-label="Messages">
        {messages.isSuccess && count === 0 && (
          <p className="mt-10 text-center text-sm text-muted-foreground">
            Squad formed! Send the first message to {name}.
          </p>
        )}
        <ul className="space-y-2">
          {(messages.data ?? []).map((m) => {
            const mine = m.sender_id === userId;
            return (
              <li key={m.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap",
                    mine ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md bg-secondary text-foreground",
                  )}
                >
                  {m.body}
                  <span className={cn("mt-0.5 block text-[10px]", mine ? "text-primary-foreground/70" : "text-muted-foreground")}>
                    {new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
        <div ref={endRef} />
      </div>

      <form onSubmit={onSubmit} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-border bg-background/85 px-3 pt-2.5 backdrop-blur-lg pb-safe">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
          aria-label="Message"
          placeholder={`Message ${name}…`}
          className="h-12 rounded-full border border-input bg-secondary/70 px-4 text-base focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!text.trim() || send.isPending || !chat.data}
          className="flex size-12 items-center justify-center rounded-full bg-neon text-primary-foreground shadow-glow disabled:opacity-40"
        >
          <SendHorizontal className="size-5" />
        </button>
      </form>
    </main>
  );
}

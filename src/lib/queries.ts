import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type Contacts = Tables<"profile_contacts">;
export type Match = Tables<"matches">;
export type Message = Tables<"messages">;

export type DiscoverFilters = { game?: string; lang?: string; platform?: string; mic?: string };

export const myProfileQuery = (userId: string) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async (): Promise<Profile | null> => {
      const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const myContactsQuery = (userId: string) =>
  queryOptions({
    queryKey: ["contacts", userId],
    queryFn: async (): Promise<Contacts | null> => {
      const { data, error } = await supabase
        .from("profile_contacts")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });

export const discoverQuery = (userId: string, filters: DiscoverFilters) =>
  queryOptions({
    queryKey: ["discover", userId, filters],
    queryFn: async (): Promise<Profile[]> => {
      const args: { _game?: string; _language?: string; _platform?: string; _mic?: string } = {};
      if (filters.game) args._game = filters.game;
      if (filters.lang) args._language = filters.lang;
      if (filters.platform) args._platform = filters.platform;
      if (filters.mic) args._mic = filters.mic;
      const { data, error } = await supabase.rpc("discover_players", args);
      if (error) throw error;
      return data ?? [];
    },
  });

export type MatchListItem = { match: Match; other: Profile | null; lastMessage: Message | null };

export const matchesQuery = (userId: string) =>
  queryOptions({
    queryKey: ["matches", userId],
    queryFn: async (): Promise<MatchListItem[]> => {
      const { data: matches, error } = await supabase
        .from("matches")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      if (!matches || matches.length === 0) return [];
      const otherIds = matches.map((m) => (m.user_a === userId ? m.user_b : m.user_a));
      const [profilesRes, messagesRes] = await Promise.all([
        supabase.from("profiles").select("*").in("id", otherIds),
        supabase
          .from("messages")
          .select("*")
          .in(
            "match_id",
            matches.map((m) => m.id),
          )
          .order("created_at", { ascending: false })
          .limit(300),
      ]);
      if (profilesRes.error) throw profilesRes.error;
      if (messagesRes.error) throw messagesRes.error;
      const profiles = new Map((profilesRes.data ?? []).map((p) => [p.id, p]));
      const last = new Map<string, Message>();
      for (const msg of messagesRes.data ?? []) {
        if (!last.has(msg.match_id)) last.set(msg.match_id, msg);
      }
      const items = matches.map((match) => ({
        match,
        other: profiles.get(match.user_a === userId ? match.user_b : match.user_a) ?? null,
        lastMessage: last.get(match.id) ?? null,
      }));
      const activity = (i: MatchListItem) => i.lastMessage?.created_at ?? i.match.created_at;
      return items.sort((a, b) => activity(b).localeCompare(activity(a)));
    },
  });

export type ChatInfo = { match: Match; other: Profile | null; contacts: Contacts | null };

export const chatQuery = (matchId: string, userId: string) =>
  queryOptions({
    queryKey: ["chat", matchId, userId],
    queryFn: async (): Promise<ChatInfo | null> => {
      const { data: match, error } = await supabase
        .from("matches")
        .select("*")
        .eq("id", matchId)
        .maybeSingle();
      if (error) throw error;
      if (!match) return null;
      const otherId = match.user_a === userId ? match.user_b : match.user_a;
      const [profileRes, contactsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", otherId).maybeSingle(),
        supabase.from("profile_contacts").select("*").eq("user_id", otherId).maybeSingle(),
      ]);
      if (profileRes.error) throw profileRes.error;
      if (contactsRes.error) throw contactsRes.error;
      return { match, other: profileRes.data, contacts: contactsRes.data };
    },
  });

export const messagesQuery = (matchId: string) =>
  queryOptions({
    queryKey: ["messages", matchId],
    queryFn: async (): Promise<Message[]> => {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("match_id", matchId)
        .order("created_at", { ascending: true })
        .limit(500);
      if (error) throw error;
      return data ?? [];
    },
  });

export const avatarUrlQuery = (path: string) =>
  queryOptions({
    queryKey: ["avatar-url", path],
    staleTime: 50 * 60 * 1000,
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase.storage.from("avatars").createSignedUrl(path, 3600);
      if (error) return null;
      return data.signedUrl;
    },
  });

/** Records Team Up or Skip. Returns the match id when both players chose Team Up. */
export async function recordSwipe(
  userId: string,
  targetId: string,
  action: "team_up" | "skip",
): Promise<string | null> {
  const { error } = await supabase
    .from("swipes")
    .upsert({ swiper_id: userId, target_id: targetId, action });
  if (error) throw error;
  if (action !== "team_up") return null;
  const { data, error: matchError } = await supabase
    .from("matches")
    .select("id")
    .or(
      `and(user_a.eq.${userId},user_b.eq.${targetId}),and(user_a.eq.${targetId},user_b.eq.${userId})`,
    )
    .maybeSingle();
  if (matchError) throw matchError;
  return data?.id ?? null;
}

export type ProfileFormValues = {
  nickname: string;
  avatar_url: string | null;
  bio: string;
  languages: string[];
  region: string;
  timezone: string;
  platform: string;
  mic: string;
  play_style: string;
  games: string[];
  discord: string;
  steam: string;
  game_id: string;
};

export async function saveProfile(userId: string, v: ProfileFormValues): Promise<void> {
  const { error } = await supabase.from("profiles").upsert({
    id: userId,
    nickname: v.nickname.trim(),
    avatar_url: v.avatar_url,
    bio: v.bio.trim(),
    languages: v.languages,
    region: v.region,
    timezone: v.timezone,
    platform: v.platform,
    mic: v.mic,
    play_style: v.play_style,
    games: v.games,
  });
  if (error) throw error;
  const { error: contactError } = await supabase.from("profile_contacts").upsert({
    user_id: userId,
    discord: v.discord.trim(),
    steam: v.steam.trim(),
    game_id: v.game_id.trim(),
  });
  if (contactError) throw contactError;
}

export async function uploadAvatar(userId: string, file: File): Promise<string> {
  const ext = (file.name.split(".").pop() ?? "png").toLowerCase().replace(/[^a-z0-9]/g, "") || "png";
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage
    .from("avatars")
    .upload(path, file, { contentType: file.type, cacheControl: "3600" });
  if (error) throw error;
  return path;
}

export type ClipItem = {
  id: string;
  user_id: string;
  title: string;
  game_tag: string | null;
  video_url: string;
  likes_count: number;
  created_at: string;
  author?: Profile | null;
};

export type StreamItem = {
  id: string;
  user_id: string;
  title: string;
  game_tag: string | null;
  room_name: string;
  is_live: boolean;
  viewers_count: number;
  started_at: string;
  author?: Profile | null;
};

export type GamingNewsItem = {
  id: string;
  title: string;
  summary: string;
  category: string;
  game_title: string;
  cover_url: string | null;
  source_url: string | null;
  published_at: string;
};

export const clipsQuery = () =>
  queryOptions({
    queryKey: ["clips"],
    queryFn: async (): Promise<ClipItem[]> => {
      const { data: clips, error } = await (supabase as any)
        .from("clips")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (error) throw error;
      if (!clips || clips.length === 0) return [];

      const userIds = Array.from(new Set(clips.map((c: any) => c.user_id))) as string[];
      const { data: profiles } = await supabase.from("profiles").select("*").in("id", userIds);
      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

      return clips.map((c: any) => ({
        ...c,
        author: profileMap.get(c.user_id) ?? null,
      }));
    },
  });

export async function uploadClip(
  userId: string,
  file: File,
  title: string,
  gameTag: string,
): Promise<void> {
  const ext = (file.name.split(".").pop() ?? "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
  const path = `${userId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("clips")
    .upload(path, file, { contentType: file.type, cacheControl: "3600" });
  if (uploadError) throw uploadError;

  const { data: publicData } = supabase.storage.from("clips").getPublicUrl(path);

  const { error: dbError } = await (supabase as any).from("clips").insert({
    user_id: userId,
    title: title.trim(),
    game_tag: gameTag.trim() || null,
    video_url: publicData.publicUrl,
  });
  if (dbError) throw dbError;
}

export const activeStreamsQuery = () =>
  queryOptions({
    queryKey: ["active-streams"],
    refetchInterval: 15000,
    queryFn: async (): Promise<StreamItem[]> => {
      const { data: streams, error } = await (supabase as any)
        .from("streams")
        .select("*")
        .eq("is_live", true)
        .order("started_at", { ascending: false });
      if (error) throw error;
      if (!streams || streams.length === 0) return [];

      const userIds = Array.from(new Set(streams.map((s: any) => s.user_id))) as string[];
      const { data: profiles } = await supabase.from("profiles").select("*").in("id", userIds);
      const profileMap = new Map((profiles ?? []).map((p) => [p.id, p]));

      return streams.map((s: any) => ({
        ...s,
        author: profileMap.get(s.user_id) ?? null,
      }));
    },
  });

export async function startStream(userId: string, title: string, gameTag: string): Promise<StreamItem> {
  // Завершаем старые зависшие эфиры пользователя, если были
  await (supabase as any)
    .from("streams")
    .update({ is_live: false, ended_at: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("is_live", true);

  const roomName = `squadlink_${userId.slice(0, 8)}_${Date.now()}`;
  const { data, error } = await (supabase as any)
    .from("streams")
    .insert({
      user_id: userId,
      title: title.trim() || "Игровой эфир",
      game_tag: gameTag.trim() || null,
      room_name: roomName,
      is_live: true,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function stopStream(streamId: string): Promise<void> {
  const { error } = await (supabase as any)
    .from("streams")
    .update({ is_live: false, ended_at: new Date().toISOString() })
    .eq("id", streamId);
  if (error) throw error;
}

export const gamingNewsQuery = () =>
  queryOptions({
    queryKey: ["gaming-news"],
    queryFn: async (): Promise<GamingNewsItem[]> => {
      const { data, error } = await (supabase as any)
        .from("gaming_news")
        .select("*")
        .order("published_at", { ascending: false })
        .limit(30);
      if (error) throw error;
      return data ?? [];
    },
  });

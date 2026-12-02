import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Camera, Loader2 } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { z } from "zod";

import { Chip } from "@/components/Chip";
import { GameSelector } from "@/components/GameSelector";
import { PlayerAvatar } from "@/components/PlayerAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { COMMON_LANGUAGES, LANGUAGES, MIC_OPTIONS, PLATFORMS, PLAY_STYLES, REGIONS } from "@/lib/options";
import {
  myContactsQuery,
  myProfileQuery,
  saveProfile,
  uploadAvatar,
  type ProfileFormValues,
} from "@/lib/queries";

const stepSchemas = [
  z.object({
    nickname: z.string().trim().min(2, "Nickname needs at least 2 characters").max(24, "Nickname can be up to 24 characters"),
    languages: z.array(z.string()).min(1, "Pick at least one language").max(10, "Pick up to 10 languages"),
    region: z.string().min(1, "Pick your region"),
  }),
  z.object({}),
  z.object({
    games: z.array(z.string()).min(1, "Add at least one game").max(20),
  }),
];

function timezones(): string[] {
  if (typeof Intl.supportedValuesOf === "function") return Intl.supportedValuesOf("timeZone");
  return ["UTC"];
}

const selectClass =
  "h-11 w-full rounded-md border border-input bg-secondary/60 px-3 text-base text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function Field({ label, htmlFor, children }: { label: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      {htmlFor ? (
        <Label htmlFor={htmlFor}>{label}</Label>
      ) : (
        <p className="text-sm font-medium leading-none">{label}</p>
      )}
      {children}
    </div>
  );
}

function LanguagePicker({ value, onToggle }: { value: string[]; onToggle: (lang: string) => void }) {
  const [search, setSearch] = useState("");
  const term = search.trim().toLowerCase();
  const shown = term
    ? LANGUAGES.filter((l) => l.toLowerCase().includes(term))
    : [...value, ...COMMON_LANGUAGES.filter((l) => !value.includes(l))];
  return (
    <div className="space-y-3">
      <Input
        type="search"
        className="h-11"
        aria-label="Search languages"
        placeholder={`Search all ${LANGUAGES.length} languages…`}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="flex max-h-56 flex-wrap gap-2 overflow-y-auto p-1">
        {shown.map((lang) => (
          <Chip key={lang} selected={value.includes(lang)} onClick={() => onToggle(lang)}>
            {lang}
          </Chip>
        ))}
        {shown.length === 0 && <p className="text-sm text-muted-foreground">No language matches “{search}”.</p>}
      </div>
    </div>
  );
}

const STEP_TITLES = ["Who are you?", "How do you play?", "What do you play?"];

export function ProfileForm({
  userId,
  initial,
  stepped,
  submitLabel,
  onSaved,
}: {
  userId: string;
  initial: ProfileFormValues;
  stepped: boolean;
  submitLabel: string;
  onSaved: () => void;
}) {
  const queryClient = useQueryClient();
  const [v, setV] = useState<ProfileFormValues>(initial);
  const [step, setStep] = useState(0);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) =>
    setV((prev) => ({ ...prev, [key]: value }));

  const save = useMutation({
    mutationFn: () => saveProfile(userId, v),
    onSuccess: async () => {
      // Refetch now: the onboarding gate reads this cached profile on the next navigation.
      await Promise.all([
        queryClient.fetchQuery({ ...myProfileQuery(userId), staleTime: 0 }),
        queryClient.fetchQuery({ ...myContactsQuery(userId), staleTime: 0 }),
      ]);
      onSaved();
    },
    onError: () => toast.error("Couldn't save your profile. Please try again."),
  });

  const validate = (index: number): boolean => {
    const result = stepSchemas[index]?.safeParse(v);
    if (result && !result.success) {
      toast.error(result.error.issues[0]?.message ?? "Please check your details");
      return false;
    }
    return true;
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      toast.error("Please choose a PNG, JPG, WebP or GIF image.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("That image is over 5 MB. Please choose a smaller one.");
      return;
    }
    setUploading(true);
    try {
      set("avatar_url", await uploadAvatar(userId, file));
    } catch {
      toast.error("Couldn't upload the picture. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const toggleLanguage = (lang: string) =>
    set("languages", v.languages.includes(lang) ? v.languages.filter((l) => l !== lang) : [...v.languages, lang]);

  const sections: ReactNode[] = [
    <div key="who" className="space-y-5">
      <div className="flex items-center gap-4">
        <PlayerAvatar path={v.avatar_url} name={v.nickname || "?"} className="size-20 text-2xl" />
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="sr-only"
            aria-label="Avatar image"
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
            {uploading ? <Loader2 className="animate-spin" /> : <Camera />}
            {v.avatar_url ? "Change avatar" : "Upload avatar"}
          </Button>
          <p className="mt-1.5 text-xs text-muted-foreground">PNG, JPG, WebP or GIF, up to 5 MB</p>
        </div>
      </div>
      <Field label="Nickname" htmlFor="nickname">
        <Input id="nickname" className="h-11" maxLength={24} value={v.nickname} onChange={(e) => set("nickname", e.target.value)} placeholder="Your gamer tag" />
      </Field>
      <Field label="Short bio (optional)" htmlFor="bio">
        <Textarea id="bio" maxLength={200} rows={2} value={v.bio} onChange={(e) => set("bio", e.target.value)} placeholder="Roles, ranks, when you usually play…" />
      </Field>
      <Field label="Languages you speak">
        <LanguagePicker value={v.languages} onToggle={toggleLanguage} />
      </Field>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Region" htmlFor="region">
          <select id="region" className={selectClass} value={v.region} onChange={(e) => set("region", e.target.value)}>
            <option value="">Choose region</option>
            {REGIONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Timezone" htmlFor="timezone">
          <select id="timezone" className={selectClass} value={v.timezone} onChange={(e) => set("timezone", e.target.value)}>
            {!timezones().includes(v.timezone) && <option value={v.timezone}>{v.timezone || "Choose timezone"}</option>}
            {timezones().map((tz) => (
              <option key={tz} value={tz}>
                {tz.replace(/_/g, " ")}
              </option>
            ))}
          </select>
        </Field>
      </div>
    </div>,
    <div key="how" className="space-y-5">
      <Field label="Platform">
        <div className="flex flex-wrap gap-2">
          {PLATFORMS.map((o) => (
            <Chip key={o.value} selected={v.platform === o.value} onClick={() => set("platform", o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Mic preference">
        <div className="flex flex-wrap gap-2">
          {MIC_OPTIONS.map((o) => (
            <Chip key={o.value} selected={v.mic === o.value} onClick={() => set("mic", o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </Field>
      <Field label="Play style">
        <div className="flex flex-wrap gap-2">
          {PLAY_STYLES.map((o) => (
            <Chip key={o.value} selected={v.play_style === o.value} onClick={() => set("play_style", o.value)}>
              {o.label}
            </Chip>
          ))}
        </div>
      </Field>
    </div>,
    <div key="what" className="space-y-5">
      <Field label="Your games">
        <GameSelector value={v.games} onChange={(games) => set("games", games)} />
      </Field>
      <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
        <div>
          <p className="text-sm font-semibold">Your IDs (optional)</p>
          <p className="text-xs text-muted-foreground">Only players you squad up with can see and copy these.</p>
        </div>
        <Field label="Discord" htmlFor="discord">
          <Input id="discord" className="h-11" maxLength={60} value={v.discord} onChange={(e) => set("discord", e.target.value)} placeholder="username" />
        </Field>
        <Field label="Steam" htmlFor="steam">
          <Input id="steam" className="h-11" maxLength={60} value={v.steam} onChange={(e) => set("steam", e.target.value)} placeholder="Steam name or friend code" />
        </Field>
        <Field label="Game ID" htmlFor="game_id">
          <Input id="game_id" className="h-11" maxLength={60} value={v.game_id} onChange={(e) => set("game_id", e.target.value)} placeholder="Riot ID, PSN, Xbox, in-game ID…" />
        </Field>
      </div>
    </div>,
  ];

  const submit = () => {
    if (stepped) {
      if (!validate(step)) return;
      if (step < sections.length - 1) {
        setStep(step + 1);
        window.scrollTo({ top: 0 });
        return;
      }
    } else if (!stepSchemas.every((_, i) => validate(i))) {
      return;
    }
    save.mutate();
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="space-y-6"
    >
      {stepped ? (
        <>
          <div>
            <div className="flex gap-1.5" aria-hidden>
              {sections.map((_, i) => (
                <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-neon" : "bg-secondary"}`} />
              ))}
            </div>
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-primary">
              Step {step + 1} of {sections.length}
            </p>
            <h1 className="mt-1 text-2xl font-bold">{STEP_TITLES[step]}</h1>
          </div>
          {sections[step]}
        </>
      ) : (
        sections.map((section, i) => (
          <section key={i} className="space-y-4">
            <h2 className="text-lg font-bold">{STEP_TITLES[i]}</h2>
            {section}
          </section>
        ))
      )}

      <div className="flex gap-3">
        {stepped && step > 0 && (
          <Button type="button" variant="outline" className="h-12 flex-1" onClick={() => setStep(step - 1)}>
            Back
          </Button>
        )}
        <Button type="submit" disabled={save.isPending || uploading} className="h-12 flex-1 bg-neon font-bold text-primary-foreground shadow-glow">
          {save.isPending && <Loader2 className="animate-spin" />}
          {stepped && step < sections.length - 1 ? "Next" : submitLabel}
        </Button>
      </div>
    </form>
  );
}

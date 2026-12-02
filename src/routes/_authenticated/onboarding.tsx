import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";

import { Logo } from "@/components/Logo";
import { ProfileForm } from "@/components/ProfileForm";
import { pageHead } from "@/lib/head";
import { myProfileQuery } from "@/lib/queries";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => pageHead("Set up your profile — TeamFinder", "Tell other players how and what you play."),
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQuery(context.userId));
    if (profile) throw redirect({ to: "/discover" });
  },
  component: OnboardingPage,
});

function OnboardingPage() {
  const { userId, email } = Route.useRouteContext();
  const navigate = useNavigate();
  const suggested = (email.split("@")[0] ?? "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 24);

  return (
    <main className="min-h-dvh bg-arena">
      <div className="mx-auto max-w-md px-5 py-6">
        <Logo />
        <div className="mt-6">
          <ProfileForm
            userId={userId}
            stepped
            submitLabel="Start finding teammates"
            onSaved={() => void navigate({ to: "/discover", replace: true })}
            initial={{
              nickname: suggested,
              avatar_url: null,
              bio: "",
              languages: ["English"],
              region: "",
              timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
              platform: "pc",
              mic: "mic_on",
              play_style: "casual",
              games: [],
              discord: "",
              steam: "",
              game_id: "",
            }}
          />
        </div>
      </div>
    </main>
  );
}

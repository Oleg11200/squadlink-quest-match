import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { BottomNav } from "@/components/BottomNav";
import { useTableInserts } from "@/hooks/use-table-inserts";
import { myProfileQuery } from "@/lib/queries";

// The tabbed part of the app. Players without a profile are sent to onboarding first.
export const Route = createFileRoute("/_authenticated/_app")({
  beforeLoad: async ({ context }) => {
    const profile = await context.queryClient.ensureQueryData(myProfileQuery(context.userId));
    if (!profile) throw redirect({ to: "/onboarding" });
  },
  component: AppLayout,
});

function AppLayout() {
  const queryClient = useQueryClient();
  useTableInserts("matches", null, () => {
    void queryClient.invalidateQueries({ queryKey: ["matches"] });
  });
  useTableInserts("messages", null, () => {
    void queryClient.invalidateQueries({ queryKey: ["matches"] });
  });

  return (
    <div className="min-h-dvh bg-arena">
      <div className="mx-auto max-w-md pb-24">
        <Outlet />
      </div>
      <BottomNav />
    </div>
  );
}

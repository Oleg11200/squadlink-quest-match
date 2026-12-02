import { Link } from "@tanstack/react-router";
import { Compass, MessagesSquare, UserRound } from "lucide-react";

const TABS = [
  { to: "/discover", label: "Discover", icon: Compass },
  { to: "/matches", label: "Matches", icon: MessagesSquare },
  { to: "/profile", label: "Profile", icon: UserRound },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/85 backdrop-blur-lg pb-safe"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3">
        {TABS.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex flex-col items-center gap-1 pt-2.5 pb-1 text-xs font-semibold text-muted-foreground transition-colors"
              activeProps={{ className: "text-primary [&_svg]:drop-shadow-[0_0_8px_var(--primary)]" }}
            >
              <Icon className="size-6" />
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import { Link } from "@tanstack/react-router";
import { Compass, Radio, Flame, MessagesSquare, UserRound } from "lucide-react";

const TABS = [
  { to: "/discover", label: "Поиск", icon: Compass },
  { to: "/live", label: "Эфиры", icon: Radio, isLiveTab: true },
  { to: "/news", label: "Новости", icon: Flame },
  { to: "/matches", label: "Чаты", icon: MessagesSquare },
  { to: "/profile", label: "Профиль", icon: UserRound },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 cyber-glass border-t border-primary/25 pb-safe"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5 items-center px-1">
        {TABS.map(({ to, label, icon: Icon, ...rest }) => {
          const isLiveTab = "isLiveTab" in rest && rest.isLiveTab;

          return (
            <li key={to}>
              <Link
                to={to}
                className="group relative flex flex-col items-center gap-1 pt-2.5 pb-1.5 text-[11px] font-semibold tracking-wide text-muted-foreground transition-all hover:text-foreground"
                activeProps={{
                  className:
                    "!text-primary [&_svg]:drop-shadow-[0_0_10px_var(--primary)]",
                }}
              >
                <div className="relative flex items-center justify-center">
                  <Icon
                    className={`size-5.5 transition-transform duration-200 group-hover:scale-110 ${
                      isLiveTab ? "text-neon-pink" : ""
                    }`}
                  />
                  {isLiveTab && (
                    <span className="absolute -top-0.5 -right-1 flex size-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-neon-pink opacity-75" />
                      <span className="relative inline-flex size-2 rounded-full bg-neon-pink" />
                    </span>
                  )}
                </div>
                <span className="font-display uppercase tracking-wider">
                  {label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

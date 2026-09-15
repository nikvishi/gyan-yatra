import { Link, useRouterState } from "@tanstack/react-router";
import { Coins, Compass, GraduationCap, Home, Languages, Trophy, UserRound } from "lucide-react";
import { Wordmark } from "@/components/motifs";
import { avatarById } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { frameColor } from "@/lib/shop";
import { useT } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/home", key: "navCamp", icon: Home },
  { to: "/study", key: "navStudy", icon: GraduationCap },
  { to: "/explore", key: "navExplore", icon: Compass },
  { to: "/progress", key: "navBadges", icon: Trophy },
  { to: "/profile", key: "navYou", icon: UserRound },
] as const;

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const avatar = avatarById(profile.avatarId);
  const ring = frameColor(profile.avatarFrame);
  const t = useT();

  return (
    <div className="mandala-wash min-h-dvh">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/85 px-4 py-3 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Wordmark compact />
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setLanguage(profile.language === "en" ? "hi" : "en")}
              className="flex items-center gap-1 rounded-full border border-line px-2.5 py-1 text-xs font-medium text-muted hover:text-ink"
              title={t("language")}
            >
              <Languages className="size-3.5" />
              {profile.language === "en" ? "हिं" : "EN"}
            </button>
            <Link
              to="/shop"
              className="stat-pill flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums transition-transform active:scale-95 sm:text-sm"
              style={{ "--stat-color": "var(--color-marigold)" } as React.CSSProperties}
              aria-label="Coin shop"
            >
              {progress.stars}★ · {progress.coins}
              <Coins className="size-3.5" />
            </Link>
            <Link to="/profile" className="flex items-center gap-2">
              <img
                src={avatar.src}
                alt=""
                className="size-9 rounded-full object-cover ring-2 ring-saffron/40"
                style={ring ? { boxShadow: `0 0 0 3px ${ring}` } : undefined}
              />
              <span className="sr-only">Profile</span>
            </Link>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-md">
        <ul className="mx-auto grid max-w-3xl grid-cols-5">
          {NAV.map((item) => {
            const active = pathname === item.to || pathname.startsWith(`${item.to}/`);
            const Icon = item.icon;
            return (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "mx-1 flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] font-medium transition-colors duration-150",
                    active ? "bg-saffron/12 text-saffron" : "text-muted",
                  )}
                >
                  <Icon className="size-5" strokeWidth={active ? 2.4 : 2} />
                  {t(item.key)}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

import { useState } from "react";
import { createFileRoute, Navigate, useNavigate } from "@tanstack/react-router";
import { AVATARS } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Wordmark } from "@/components/motifs";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/avatar")({ component: AvatarPage });

function AvatarPage() {
  const navigate = useNavigate();
  const profile = useAppStore((s) => s.profile);
  const setAvatar = useAppStore((s) => s.setAvatar);
  const setName = useAppStore((s) => s.setName);
  const finishOnboarding = useAppStore((s) => s.finishOnboarding);
  const [name, setLocalName] = useState(profile.name);
  const [picked, setPicked] = useState(profile.avatarId || "mora");
  const t = useT();

  if (!profile.ageGroup) return <Navigate to="/" />;

  function go() {
    setAvatar(picked);
    setName(name.trim() || "Yatri");
    finishOnboarding();
    void navigate({ to: "/home" });
  }

  return (
    <main className="mandala-wash min-h-dvh px-5 py-8">
      <div className="mx-auto max-w-lg">
        <Wordmark compact />
        <header className="rise-in mt-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-saffron uppercase">
            {t("chooseACompanion")}
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold">{t("whoWalksWithYou")}</h1>
          <p className="mt-2 text-muted">{t("mascotAndName")}</p>
        </header>

        <ul className="rise-in rise-in-1 mt-6 grid grid-cols-3 gap-3">
          {AVATARS.map((a) => {
            const on = picked === a.id;
            return (
              <li key={a.id}>
                <button
                  type="button"
                  onClick={() => setPicked(a.id)}
                  className={cn(
                    "flex w-full flex-col items-center gap-2 rounded-xl p-2 text-center transition-[box-shadow,transform] duration-150 active:scale-[0.97]",
                    on ? "bg-paper shadow-lift ring-2 ring-saffron" : "bg-paper/70 shadow-card",
                  )}
                >
                  <img src={a.src} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  <span className="font-display text-sm font-semibold">{a.name}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <p className="mt-3 text-center text-sm text-muted">
          {AVATARS.find((a) => a.id === picked)?.meaning}
        </p>

        <label className="mt-6 block">
          <span className="text-xs font-medium tracking-wide text-muted uppercase">
            {t("yourName")}
          </span>
          <input
            value={name}
            onChange={(e) => setLocalName(e.target.value)}
            placeholder="Aanya, Kabir, Meera…"
            maxLength={24}
            className="mt-1.5 h-12 w-full rounded-lg bg-paper px-4 text-base shadow-card outline-none focus:ring-2 focus:ring-saffron"
          />
        </label>

        <Button size="xl" className="mt-6 w-full" onClick={go}>
          {t("openTheCamp")}
        </Button>
      </div>
    </main>
  );
}

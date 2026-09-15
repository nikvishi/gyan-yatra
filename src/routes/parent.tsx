import { useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, Award, Check, Copy, Flame, Share2, Star } from "lucide-react";
import { AGE_META } from "@/lib/types";
import { activityById } from "@/lib/content";
import { findTopic } from "@/lib/curriculum";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/parent")({ component: ParentReportPage });

function daysAgo(iso: string): number {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}

function ParentReportPage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const lang = useLanguage();
  const t = useT();
  const [copied, setCopied] = useState(false);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  const weekResults = Object.values(progress.completed).filter((r) => daysAgo(r.completedAt) < 7);
  const starsThisWeek = weekResults.reduce((sum, r) => sum + r.stars, 0);
  const badgeCount = progress.badges.length;
  const ageLabel = localize(lang, AGE_META[profile.ageGroup].label, AGE_META[profile.ageGroup].labelHi);

  // Titles for anything finished this week — activities and/or Study topics.
  const finishedTitles = weekResults
    .map((r) => {
      const activity = activityById(r.activityId);
      if (activity) return localize(lang, activity.title, activity.titleHi);
      const topic = findTopic(r.activityId)?.topic;
      return topic ? localize(lang, topic.title, topic.titleHi) : r.activityId;
    })
    .slice(0, 8);

  const dueTopics = Object.values(progress.mistakes).length;

  const shareText = [
    `🎒 ${profile.name || "Yatri"} — ${t("parentReportTitle")} (${ageLabel})`,
    `⭐ ${starsThisWeek} ${t("reportStars")}`,
    `✅ ${weekResults.length} ${t("reportActivities")}`,
    `🔥 ${progress.streak} ${t("reportStreak")}`,
    `🏅 ${badgeCount} ${t("reportBadges")}`,
    finishedTitles.length ? `\n${finishedTitles.map((f) => `• ${f}`).join("\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  async function share() {
    const nav = navigator as Navigator & { share?: (data: { text: string }) => Promise<void> };
    if (nav.share) {
      try {
        await nav.share({ text: shareText });
        return;
      } catch {
        /* user cancelled the native share sheet — fall through to copy */
      }
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard unavailable — nothing more we can do offline */
    }
  }

  return (
    <Shell>
      <div className="mb-5 flex items-center gap-3">
        <Link to="/profile" className="grid size-11 place-items-center rounded-md bg-paper shadow-card" aria-label="Back">
          <ArrowLeft className="size-5" />
        </Link>
        <div>
          <h1 className="font-display text-2xl font-semibold leading-tight">{t("parentReportTitle")}</h1>
          <p className="text-sm text-muted">{t("parentReportBody")}</p>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: Star, v: starsThisWeek, l: t("reportStars"), color: "var(--color-marigold)" },
          { icon: Check, v: weekResults.length, l: t("reportActivities"), color: "var(--color-leaf)" },
          { icon: Flame, v: progress.streak, l: t("reportStreak"), color: "var(--color-clay)" },
          { icon: Award, v: badgeCount, l: t("reportBadges"), color: "var(--color-saffron)" },
        ].map((s) => (
          <div key={s.l} className="rounded-xl bg-paper p-4 text-center shadow-card" style={{ borderTop: `3px solid ${s.color}` }}>
            <s.icon className="mx-auto size-5" style={{ color: s.color }} />
            <p className="mt-1 font-display text-2xl font-semibold tabular-nums" style={{ color: s.color }}>
              {s.v}
            </p>
            <p className="text-xs text-muted">{s.l}</p>
          </div>
        ))}
      </section>

      <section className="mt-5 rounded-xl bg-paper p-4 shadow-card">
        <h2 className="font-semibold">{ageLabel}</h2>
        {finishedTitles.length === 0 ? (
          <p className="mt-2 text-sm text-muted">{t("reportNoActivity")}</p>
        ) : (
          <ul className="mt-2 grid gap-1.5 text-sm">
            {finishedTitles.map((title, i) => (
              <li key={i} className="flex items-center gap-2">
                <Check className="size-4 shrink-0 text-leaf" />
                {title}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-4 rounded-xl bg-paper p-4 shadow-card">
        <h2 className="font-semibold">{t("reportWeak")}</h2>
        <p className="mt-1 text-sm text-muted">
          {dueTopics === 0 ? t("reportWeakEmpty") : `${dueTopics} ${lang === "hi" ? "सवाल दोहराव में बाकी हैं" : "question(s) queued for revision"}`}
        </p>
      </section>

      <Button size="lg" className="mt-6 w-full" onClick={share}>
        <Share2 className="size-4" />
        {t("reportShare")}
      </Button>
      {copied && (
        <p className="pop-in mt-2 flex items-center justify-center gap-1.5 text-sm font-medium text-leaf">
          <Copy className="size-4" />
          {t("reportCopied")}
        </p>
      )}
    </Shell>
  );
}

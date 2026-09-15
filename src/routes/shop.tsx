import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Check, Coins, Snowflake } from "lucide-react";
import { avatarById } from "@/lib/content";
import { MAX_FREEZES, SHOP_ITEMS, type ShopItem } from "@/lib/shop";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT } from "@/lib/i18n";
import { playCorrect } from "@/lib/audio";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/shop")({ component: ShopPage });

function CarSwatch({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 72 36" className="h-10 w-20" aria-hidden>
      <rect x="10" y="14" width="48" height="12" rx="3" fill={color} />
      <path d="M22 14h22l-4-8H28z" fill={color} />
      <rect x="28" y="7" width="14" height="7" rx="1" fill="var(--color-paper)" opacity="0.85" />
      <circle cx="22" cy="28" r="5" fill="var(--color-night)" />
      <circle cx="50" cy="28" r="5" fill="var(--color-night)" />
    </svg>
  );
}

function ShopPage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const buyItem = useAppStore((s) => s.buyItem);
  const equipItem = useAppStore((s) => s.equipItem);
  const lang = useLanguage();
  const t = useT();

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;
  const avatar = avatarById(profile.avatarId);

  function renderItem(item: ShopItem) {
    const owned = item.kind !== "freeze" && progress.owned.includes(item.id);
    const equipped = profile.carColor === item.id || profile.avatarFrame === item.id;
    const freezeFull = item.kind === "freeze" && progress.streakFreezes >= MAX_FREEZES;
    const affordable = progress.coins >= item.price;

    return (
      <li
        key={item.id}
        className={cn(
          "flex flex-col items-center gap-2 rounded-2xl bg-paper p-4 text-center shadow-card",
          equipped && "ring-2 ring-saffron",
        )}
      >
        <div className="grid h-16 place-items-center">
          {item.kind === "car" && <CarSwatch color={item.color!} />}
          {item.kind === "frame" && (
            <img
              src={avatar.src}
              alt=""
              className="size-14 rounded-full object-cover"
              style={item.color ? { boxShadow: `0 0 0 3px ${item.color}` } : undefined}
            />
          )}
          {item.kind === "freeze" && <Snowflake className="size-10 text-peacock" />}
        </div>
        <p className="text-sm font-semibold">{lang === "hi" ? item.nameHi : item.name}</p>
        {item.kind === "freeze" && (
          <p className="text-xs text-muted">
            {t("freezeBody")} · {progress.streakFreezes}/{MAX_FREEZES} {t("freezeOwned")}
          </p>
        )}
        {equipped ? (
          <span className="flex items-center gap-1 text-xs font-semibold text-leaf">
            <Check className="size-3.5" />
            {t("shopEquipped")}
          </span>
        ) : owned ? (
          <Button size="md" variant="outline" className="w-full" onClick={() => equipItem(item.id)}>
            {t("shopEquip")}
          </Button>
        ) : (
          <Button
            size="md"
            className="w-full"
            disabled={!affordable || freezeFull}
            onClick={() => {
              if (buyItem(item.id)) playCorrect();
            }}
          >
            <Coins className="size-4" />
            {affordable ? `${item.price}` : t("notEnoughCoins")}
          </Button>
        )}
      </li>
    );
  }

  const groups: { title: string; kind: ShopItem["kind"] }[] = [
    { title: t("shopRacers"), kind: "car" },
    { title: t("shopFrames"), kind: "frame" },
    { title: t("shopPowerups"), kind: "freeze" },
  ];

  return (
    <Shell>
      <div className="flex items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">{t("shopTitle")}</h1>
          <p className="mt-1 text-sm text-muted">{t("shopBody")}</p>
        </div>
        <span
          className="stat-pill flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold tabular-nums"
          style={{ "--stat-color": "var(--color-saffron)" } as React.CSSProperties}
        >
          <Coins className="size-4" />
          {progress.coins}
        </span>
      </div>
      {groups.map((g) => (
        <section key={g.kind} className="mt-7">
          <h2 className="font-display text-xl font-semibold">{g.title}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {SHOP_ITEMS.filter((i) => i.kind === g.kind).map(renderItem)}
          </ul>
        </section>
      ))}
    </Shell>
  );
}

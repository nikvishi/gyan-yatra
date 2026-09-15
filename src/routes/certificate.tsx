import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { ArrowLeft, Download, Share2 } from "lucide-react";
import { AGE_META } from "@/lib/types";
import { levelFromXp } from "@/lib/content";
import { useAppStore } from "@/lib/store";
import { useLanguage, useT, localize } from "@/lib/i18n";
import { Shell } from "@/components/shell";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/certificate")({ component: CertificatePage });

function draw(canvas: HTMLCanvasElement, name: string, level: number, ageLabel: string, dateLabel: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const w = (canvas.width = 1000);
  const h = (canvas.height = 700);

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, "#f3e6d0");
  bg.addColorStop(1, "#e8d0a8");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#c85a12";
  ctx.lineWidth = 10;
  ctx.strokeRect(30, 30, w - 60, h - 60);
  ctx.strokeStyle = "#1a6b63";
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, w - 96, h - 96);

  ctx.textAlign = "center";
  ctx.fillStyle = "#c85a12";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("GYAN YATRA", w / 2, 130);

  ctx.fillStyle = "#2c2118";
  ctx.font = "600 22px sans-serif";
  ctx.fillText("Certificate of Achievement", w / 2, 175);

  ctx.font = "bold 56px sans-serif";
  ctx.fillStyle = "#241c16";
  ctx.fillText(name, w / 2, 300);

  ctx.font = "28px sans-serif";
  ctx.fillStyle = "#7a6654";
  ctx.fillText(`has reached Level ${level}`, w / 2, 360);
  ctx.fillText(ageLabel, w / 2, 400);

  ctx.font = "20px sans-serif";
  ctx.fillStyle = "#7a6654";
  ctx.fillText(dateLabel, w / 2, 610);
}

function CertificatePage() {
  const profile = useAppStore((s) => s.profile);
  const progress = useAppStore((s) => s.progress);
  const lang = useLanguage();
  const t = useT();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shared, setShared] = useState(false);

  const lvl = levelFromXp(progress.xp);
  const ageLabel = profile.ageGroup
    ? localize(lang, AGE_META[profile.ageGroup].label, AGE_META[profile.ageGroup].labelHi)
    : "";

  useEffect(() => {
    if (!canvasRef.current) return;
    const dateLabel = new Date().toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    draw(canvasRef.current, profile.name || "Yatri", lvl.level, ageLabel, dateLabel);
  }, [profile.name, lvl.level, ageLabel, lang]);

  if (!profile.onboarded || !profile.ageGroup) return <Navigate to="/" />;

  async function download() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `gyan-yatra-level-${lvl.level}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  }

  async function share() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return;
    const file = new File([blob], `gyan-yatra-level-${lvl.level}.png`, { type: "image/png" });
    const nav = navigator as Navigator & {
      canShare?: (data: { files: File[] }) => boolean;
      share?: (data: { files: File[]; text?: string }) => Promise<void>;
    };
    if (nav.canShare?.({ files: [file] }) && nav.share) {
      try {
        await nav.share({ files: [file], text: `${profile.name || "Yatri"} — Level ${lvl.level} on Gyan Yatra!` });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
        return;
      } catch {
        /* user cancelled — fall through to download */
      }
    }
    void download();
  }

  return (
    <Shell>
      <div className="mb-5 flex items-center gap-3">
        <Link to="/progress" className="grid size-11 place-items-center rounded-md bg-paper shadow-card" aria-label="Back">
          <ArrowLeft className="size-5" />
        </Link>
        <h1 className="font-display text-2xl font-semibold leading-tight">{t("certTitle")}</h1>
      </div>

      <div className="overflow-hidden rounded-2xl shadow-lift">
        <canvas ref={canvasRef} className="w-full" />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button size="lg" variant="outline" onClick={download}>
          <Download className="size-4" />
          {t("certDownload")}
        </Button>
        <Button size="lg" onClick={share}>
          <Share2 className="size-4" />
          {t("certShare")}
        </Button>
      </div>
      {shared && <p className="pop-in mt-3 text-center text-sm font-medium text-leaf">{t("reportCopied")}</p>}
    </Shell>
  );
}

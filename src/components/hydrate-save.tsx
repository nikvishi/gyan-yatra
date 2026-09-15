import { useEffect, type ReactNode } from "react";
import { useAppStore } from "@/lib/store";
import { unlockAudio } from "@/lib/audio";

/** Load the offline save once, and unlock audio on first gesture. */
export function HydrateSave({ children }: { children: ReactNode }) {
  const hydrate = useAppStore((s) => s.hydrate);
  const hydrated = useAppStore((s) => s.hydrated);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const onFirst = () => unlockAudio();
    window.addEventListener("pointerdown", onFirst, { once: true });
    return () => window.removeEventListener("pointerdown", onFirst);
  }, []);

  if (!hydrated) {
    return (
      <div className="mandala-wash grid min-h-dvh place-items-center">
        <p className="font-display text-2xl text-ink">Gyan Yatra</p>
      </div>
    );
  }
  return <>{children}</>;
}

/** Quiet lotus watermark — decorative, not a substitute for illustration. */
export function LotusMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <path
        d="M40 66c-8-10-20-16-26-30 10 2 18 8 26 18 8-10 16-16 26-18-6 14-18 20-26 30Z"
        fill="currentColor"
      />
      <path
        d="M40 18c4 8 6 14 6 20a6 6 0 1 1-12 0c0-6 2-12 6-20Z"
        fill="currentColor"
      />
      <circle cx="40" cy="42" r="5" fill="currentColor" opacity="0.5" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-md bg-saffron text-saffron-fg">
        <LotusMark className="size-5" />
      </span>
      <span className="leading-none">
        <span className="block font-display text-lg font-semibold tracking-tight">
          Gyan Yatra
        </span>
        {!compact && (
          <span className="mt-0.5 block text-[11px] font-medium tracking-[0.14em] text-muted uppercase">
            ज्ञान यात्रा
          </span>
        )}
      </span>
    </div>
  );
}

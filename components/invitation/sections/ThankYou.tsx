import { Ornament } from "./Ornament";

/**
 * Shown once an invitation has expired. Rendered outside InvitationView, so
 * every theme variable carries a neutral fallback.
 */
export function ThankYou({ coupleTitle }: { coupleTitle: string }) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-[var(--bg,#f6f5f1)] px-8 py-16 text-center text-[var(--text,#2b2a27)] font-[family-name:var(--font-body,var(--font-eb-garamond),serif)]">
      <div className="w-full max-w-[480px]">
        <Ornament color="text-[var(--accent,#7a6a4f)]" />
        <h1 className="mt-8 font-[family-name:var(--font-display,var(--font-cormorant-garamond),serif)] text-[2.75rem] leading-tight [overflow-wrap:anywhere]">
          {coupleTitle}
        </h1>
        <p className="mt-6 text-lg leading-relaxed">Terima kasih atas doa dan kehadiran anda.</p>
        <p className="mt-3 text-base text-[var(--muted,#5f5c55)]">Kad jemputan ini telah tamat tempoh.</p>
        <Ornament className="mt-10" color="text-[var(--accent,#7a6a4f)]" />
      </div>
    </main>
  );
}

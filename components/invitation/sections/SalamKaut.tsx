import type { InvitationContent } from "@/lib/content/schema";
import { CopyButton } from "./CopyButton";
import { sectionHeading, wrapAnywhere } from "./ui";

type SalamKautData = NonNullable<InvitationContent["extras"]["salamKaut"]>;

export function hasSalamKaut(data: SalamKautData | undefined): data is SalamKautData {
  return Boolean(data && (data.qrImageUrl || data.bankName || data.accountName || data.accountNumber));
}

export function SalamKaut({ data }: { data: SalamKautData }) {
  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>Salam Kaut</h2>
      {data.qrImageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- couple's uploaded QR
        <img
          src={data.qrImageUrl}
          alt="Kod QR Salam Kaut"
          loading="lazy"
          className="mx-auto mt-8 w-56 max-w-full rounded-sm bg-(--surface)"
        />
      )}
      {(data.bankName || data.accountName || data.accountNumber) && (
        <div className="mt-8 space-y-1">
          {data.bankName && <p className="text-lg font-medium">{data.bankName}</p>}
          {data.accountName && (
            <p className={`text-base text-(--muted) ${wrapAnywhere}`}>{data.accountName}</p>
          )}
          {data.accountNumber && (
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 pt-3">
              <span className="text-xl tracking-wider tabular-nums">{data.accountNumber}</span>
              <CopyButton text={data.accountNumber} label="Salin nombor akaun" />
            </div>
          )}
        </div>
      )}
    </section>
  );
}

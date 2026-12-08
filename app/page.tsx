import Link from "next/link";
import { defaultTemplates } from "@/lib/templates/defaults";

/** Holding page until launch: what this is, and the template demos. */
export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#f6f5f1] px-6 py-16 text-center text-[#2b2a27] font-(family-name:--font-eb-garamond)">
      <div className="w-full max-w-[480px]">
        <h1 className="font-(family-name:--font-cormorant-garamond) text-[2.75rem] leading-tight font-medium">
          walimatul.my
        </h1>
        <div aria-hidden="true" className="mx-auto mt-6 h-px w-16 bg-[#7a6a4f]" />
        <p className="mt-6 text-lg leading-relaxed text-[#5f5c55]">
          Kad kahwin digital yang cantik — akan dilancarkan tidak lama lagi.
        </p>
        <h2 className="mt-12 text-sm tracking-[0.2em] text-[#5f5c55] uppercase">Lihat contoh templat</h2>
        <ul className="mt-5 grid grid-cols-2 gap-3">
          {defaultTemplates.map((t) => (
            <li key={t.id}>
              <Link
                href={`/demo/${t.id}`}
                className="flex min-h-12 items-center justify-center rounded-full border border-[#2b2a27]/25 px-4 text-base transition-colors hover:border-[#7a6a4f] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a6a4f]"
              >
                {t.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

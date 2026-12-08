import type { InvitationContent } from "@/lib/content/schema";
import { toWaMeNumber } from "@/lib/phone";
import { primaryButton, secondaryButton, sectionHeading, wrapAnywhere } from "./ui";

export function Contacts({ contacts }: { contacts: InvitationContent["contacts"] }) {
  if (contacts.length === 0) return null;
  return (
    <section className="px-8 py-12 text-center">
      <h2 className={sectionHeading}>Hubungi</h2>
      <ul className="mt-8 space-y-8">
        {contacts.map((c, i) => {
          const wa = toWaMeNumber(c.phone);
          return (
            <li key={`${i}-${c.phone}`}>
              <p className={`text-lg font-medium ${wrapAnywhere}`}>{c.name}</p>
              {c.relation && <p className="text-base text-(--muted)">{c.relation}</p>}
              <div className={`mt-4 grid gap-3 ${wa ? "grid-cols-2" : ""}`}>
                <a
                  href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}
                  aria-label={`Telefon ${c.name}`}
                  className={secondaryButton}
                >
                  Telefon
                </a>
                {wa && (
                  <a
                    href={`https://wa.me/${wa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${c.name}`}
                    className={primaryButton}
                  >
                    WhatsApp
                  </a>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

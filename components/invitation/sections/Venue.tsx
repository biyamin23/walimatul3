import type { Venue as VenueData } from "@/lib/content/schema";
import { mapsLink, wazeLink } from "@/lib/location";
import { primaryButton, wrapAnywhere } from "./ui";

export function Venue({ venue }: { venue: VenueData }) {
  return (
    <div className="mt-10">
      <p className="text-base text-(--muted) italic">Bertempat di</p>
      <p className={`mt-2 text-xl leading-snug font-medium ${wrapAnywhere}`}>{venue.name}</p>
      <p className={`mx-auto mt-2 max-w-[32ch] text-base leading-relaxed text-(--muted) ${wrapAnywhere}`}>
        {venue.address}
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <a href={wazeLink(venue)} target="_blank" rel="noopener noreferrer" className={primaryButton}>
          Waze
        </a>
        <a href={mapsLink(venue)} target="_blank" rel="noopener noreferrer" className={primaryButton}>
          Google Maps
        </a>
      </div>
    </div>
  );
}

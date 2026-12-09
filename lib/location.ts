import type { Venue } from "@/lib/content/schema";

function query(venue: Venue): string {
  return encodeURIComponent(`${venue.name}, ${venue.address}`);
}

/** A stored link is used only if it is http(s); content may bypass the schema. */
function safeHttpUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const { protocol } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? url : undefined;
  } catch {
    return undefined;
  }
}

export function wazeLink(venue: Venue): string {
  return safeHttpUrl(venue.wazeUrl) ?? `https://waze.com/ul?q=${query(venue)}&navigate=yes`;
}

export function mapsLink(venue: Venue): string {
  return safeHttpUrl(venue.mapsUrl) ?? `https://www.google.com/maps/search/?api=1&query=${query(venue)}`;
}

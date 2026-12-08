import type { Venue } from "@/lib/content/schema";

function query(venue: Venue): string {
  return encodeURIComponent(`${venue.name}, ${venue.address}`);
}

export function wazeLink(venue: Venue): string {
  return venue.wazeUrl ?? `https://waze.com/ul?q=${query(venue)}&navigate=yes`;
}

export function mapsLink(venue: Venue): string {
  return venue.mapsUrl ?? `https://www.google.com/maps/search/?api=1&query=${query(venue)}`;
}

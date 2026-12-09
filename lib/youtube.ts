const ID = /^[A-Za-z0-9_-]{11}$/;
const HOSTS = new Set(["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"]);

/** Privacy-enhanced (youtube-nocookie.com) embed URL for a YouTube link, or null. */
export function youtubeEmbedUrl(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!HOSTS.has(u.hostname)) return null;
  const parts = u.pathname.split("/").filter(Boolean);
  let id: string | null | undefined;
  if (u.hostname === "youtu.be") id = parts[0];
  else if (parts[0] === "watch") id = u.searchParams.get("v");
  else if (parts[0] === "embed" || parts[0] === "shorts") id = parts[1];
  return id && ID.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}

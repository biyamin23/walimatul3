import type { InvitationContent } from "./schema";

const PLACEHOLDERS = 6;

/**
 * The fixture as shown on /demo: gallery photos become the bundled
 * public/demo/gallery placeholders, and music is dropped (no audio asset yet).
 */
export function demoContent(content: InvitationContent, origin: string): InvitationContent {
  return {
    ...content,
    extras: {
      ...content.extras,
      musicUrl: undefined,
      gallery: content.extras.gallery.map(
        (_, i) => `${origin}/demo/gallery/${(i % PLACEHOLDERS) + 1}.svg`,
      ),
    },
  };
}

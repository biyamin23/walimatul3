/** Shared by server and client components, so this module has no "use client". */

/** Fired on window, synchronously inside the "Buka Kad" click, so music can start within the gesture. */
export const OPEN_EVENT = "walimatul:buka-kad";

/** Total length of every opening animation; the invitation is revealed when it ends. */
export const OPEN_MS = 1400;

/** id of the invitation's main heading, which receives focus after the opening. */
export const INVITATION_TITLE_ID = "invitation-title";

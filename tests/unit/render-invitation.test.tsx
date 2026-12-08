import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { sampleContent } from "@/lib/content/fixtures";
import type { InvitationLookup } from "@/lib/invitations/queries";

const lookup = vi.hoisted(() => ({ current: { kind: "not_found" } as InvitationLookup }));
vi.mock("@/lib/db/client", () => ({ getDb: async () => ({}) }));
vi.mock("@/lib/invitations/queries", () => ({ findInvitation: async () => lookup.current }));

const { invitationMetadata, renderInvitation } = await import("@/app/_invitation/render");

async function thrown(p: Promise<unknown>): Promise<{ digest?: string }> {
  try {
    await p;
  } catch (e) {
    return e as { digest?: string };
  }
  throw new Error("expected a throw");
}

describe("renderInvitation (dead links)", () => {
  it("expired renders the thank-you card with the couple's names", async () => {
    const el = await renderInvitation({ kind: "expired", coupleTitle: "Aiman & Aisyah" });
    const html = renderToStaticMarkup(el);
    expect(html).toContain("Aiman &amp; Aisyah");
    expect(html).toContain("Kad jemputan ini telah tamat tempoh.");
  });

  it("not_found throws Next's 404", async () => {
    const e = await thrown(renderInvitation({ kind: "not_found" }));
    expect(e.digest).toMatch(/^NEXT_HTTP_ERROR_FALLBACK;404/);
  });
});

describe("invitationMetadata", () => {
  it("not_found throws Next's 404", async () => {
    lookup.current = { kind: "not_found" };
    const e = await thrown(invitationMetadata({ code: "nope1234" }));
    expect(e.digest).toMatch(/^NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it("live invitations keep link previews but are not indexed", async () => {
    lookup.current = {
      kind: "live",
      invitation: {
        id: "inv",
        shortCode: "abcd1234",
        slug: null,
        templateId: "melati",
        package: "premium",
        content: sampleContent,
        expiresAt: new Date("2027-06-20T15:59:59Z"),
      },
    };
    const meta = await invitationMetadata({ code: "abcd1234" });
    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.openGraph).toMatchObject({ title: "Walimatul Urus Aiman & Aisyah" });
  });
});

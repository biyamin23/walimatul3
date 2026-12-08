import { ImageResponse } from "next/og";
import { getDb } from "@/lib/db/client";
import { findInvitation } from "@/lib/invitations/queries";
import { formatTarikhBM, weddingDateOf } from "@/lib/time";
import { invitationDescription } from "./metadata";
import { resolveTemplate } from "./template";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/png";
export const ogAlt = "Kad jemputan perkahwinan";

export async function invitationOgImage(by: { code: string } | { slug: string }) {
  const db = await getDb();
  const lookup = await findInvitation(db, by);
  if (lookup.kind !== "live") {
    return new Response("Not found", { status: 404 });
  }
  const { content, templateId } = lookup.invitation;
  const t = (await resolveTemplate(db, templateId)).colors;
  const { couple } = content;
  const venue = invitationDescription(content).split(" · ")[1];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: t.bg,
          color: t.text,
          fontFamily: "serif",
          padding: 60,
          textAlign: "center",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 28,
            right: 28,
            bottom: 28,
            border: `3px solid ${t.accent}`,
            display: "flex",
          }}
        />
        <div style={{ fontSize: 30, letterSpacing: 6, color: t.muted, display: "flex" }}>
          WALIMATUL URUS
        </div>
        <div
          style={{
            fontSize: 104,
            marginTop: 28,
            lineHeight: 1.1,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          {couple.groomShort} &amp; {couple.brideShort}
        </div>
        <div style={{ width: 160, height: 4, background: t.accent, margin: "36px 0", display: "flex" }} />
        <div style={{ fontSize: 38, display: "flex" }}>{formatTarikhBM(weddingDateOf(content))}</div>
        <div style={{ fontSize: 30, marginTop: 12, color: t.muted, display: "flex" }}>{venue}</div>
      </div>
    ),
    ogSize,
  );
}

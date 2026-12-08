import { ImageResponse } from "next/og";
import { getDb } from "@/lib/db/client";
import { findInvitation } from "@/lib/invitations/queries";
import { coupleTitle } from "@/lib/content/couple";
import { formatTarikhBM, weddingDateOf } from "@/lib/time";
import { firstVenueName } from "./metadata";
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
  const title = coupleTitle(content);
  const venue = firstVenueName(content);
  try {
    // Rendered here (not streamed) so a font or layout failure lands in the catch.
    const date = formatTarikhBM(weddingDateOf(content));
    const image = new ImageResponse(designed(t, title, date, venue), ogSize);
    return new Response(await image.arrayBuffer(), { headers: image.headers });
  } catch (e) {
    console.error("OG image failed, using the plain fallback", e);
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#f6f5f1",
            color: "#2b2b2b",
            fontSize: 72,
          }}
        >
          {`Walimatul Urus ${title}`}
        </div>
      ),
      ogSize,
    );
  }
}

type Colors = Awaited<ReturnType<typeof resolveTemplate>>["colors"];

function designed(t: Colors, title: string, date: string, venue: string) {
  return (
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
        {title}
      </div>
      <div style={{ width: 160, height: 4, background: t.accent, margin: "36px 0", display: "flex" }} />
      <div style={{ fontSize: 38, display: "flex" }}>{date}</div>
      <div style={{ fontSize: 30, marginTop: 12, color: t.muted, display: "flex" }}>{venue}</div>
    </div>
  );
}

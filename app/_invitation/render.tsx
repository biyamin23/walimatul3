import { notFound } from "next/navigation";
import { Suspense, type ReactElement } from "react";
import { InvitationView } from "@/components/invitation/InvitationView";
import { ThankYou } from "@/components/invitation/sections/ThankYou";
import { getDb } from "@/lib/db/client";
import { findInvitation, type InvitationLookup } from "@/lib/invitations/queries";
import { getFeatures } from "@/lib/packages/features";
import { invitationDescription, invitationTitle } from "./metadata";
import { resolveTemplate } from "./template";
import type { Metadata } from "next";

export async function renderInvitation(lookup: InvitationLookup): Promise<ReactElement> {
  if (lookup.kind === "not_found") notFound();
  if (lookup.kind === "expired") return <ThankYou coupleTitle={lookup.coupleTitle} />;
  const { invitation } = lookup;
  const db = await getDb();
  const template = await resolveTemplate(db, invitation.templateId);
  return (
    <InvitationView
      content={invitation.content}
      template={template}
      features={getFeatures(invitation.package)}
      invitationId={invitation.id}
    />
  );
}

type By = { code: string } | { slug: string };

async function lookupBy(by: By) {
  return findInvitation(await getDb(), by);
}

/** Dynamic (DB-backed) page body; callers wrap it in Suspense. */
async function InvitationBody({ by }: { by: Promise<By> }) {
  return renderInvitation(await lookupBy(await by));
}

export function InvitationPage({ by }: { by: Promise<By> }) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-[#f6f5f1]" aria-busy="true" />}>
      <InvitationBody by={by} />
    </Suspense>
  );
}

export async function invitationMetadata(by: By): Promise<Metadata> {
  const lookup = await lookupBy(by);
  if (lookup.kind === "not_found") notFound();
  if (lookup.kind === "expired") return { title: lookup.coupleTitle, robots: { index: false } };
  const { content } = lookup.invitation;
  const title = invitationTitle(content);
  const description = invitationDescription(content);
  return {
    title,
    description,
    // Shared privately by link; previews still work, search engines stay out.
    robots: { index: false, follow: false },
    openGraph: { title, description, type: "website", locale: "ms_MY" },
    twitter: { card: "summary_large_image", title, description },
  };
}

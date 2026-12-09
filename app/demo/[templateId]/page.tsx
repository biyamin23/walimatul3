import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { InvitationView } from "@/components/invitation/InvitationView";
import { demoContent } from "@/lib/content/demo";
import {
  longNamesContent,
  minimalContent,
  sampleContent,
  threeEventsContent,
} from "@/lib/content/fixtures";
import { getDb } from "@/lib/db/client";
import { getFeatures } from "@/lib/packages/features";
import { siteOrigin } from "@/lib/site";
import { getTemplateById } from "@/lib/templates/store";

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/demo/[templateId]">): Promise<Metadata> {
  // Explicitly request-time: the DB driver reads Date.now(), which cacheComponents rejects while prerendering.
  await connection();
  // Resolving the template here lets scrapers get a real 404 for unknown ids.
  await loadTemplate(await params, await searchParams);
  return { title: "Demo templat", robots: { index: false } };
}

async function loadTemplate(
  { templateId }: { templateId: string },
  sp: { [key: string]: string | string[] | undefined },
) {
  const preview = Array.isArray(sp.preview) ? sp.preview[0] : sp.preview;
  const template = await getTemplateById(await getDb(), templateId, {
    includeInactive: preview === "1",
  });
  if (!template) notFound();
  return template;
}

const SAMPLES = { long: longNamesContent, minimal: minimalContent, three: threeEventsContent };

/** This request's origin, so demo media loads from whichever host serves the page. */
async function requestOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return siteOrigin();
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function Demo({
  params,
  searchParams,
}: Pick<PageProps<"/demo/[templateId]">, "params" | "searchParams">) {
  await connection();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const sample = one(sp.sample);
  const fixture = sample && sample in SAMPLES ? SAMPLES[sample as keyof typeof SAMPLES] : sampleContent;
  const content = demoContent(fixture, await requestOrigin());
  const template = await loadTemplate(await params, sp);
  // ?guest= previews the "Kepada …" line of the opening screen (and lets e2e test long names).
  const guest = one(sp.guest)?.trim().slice(0, 80) || undefined;
  return (
    <InvitationView
      content={content}
      template={template}
      features={getFeatures("eksklusif")}
      guestName={guest}
    />
  );
}

export default function Page(props: PageProps<"/demo/[templateId]">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-[#f6f5f1]" aria-busy="true" />}>
      <Demo params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

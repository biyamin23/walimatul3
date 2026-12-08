import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { InvitationView } from "@/components/invitation/InvitationView";
import {
  longNamesContent,
  minimalContent,
  sampleContent,
  threeEventsContent,
} from "@/lib/content/fixtures";
import { getDb } from "@/lib/db/client";
import { getFeatures } from "@/lib/packages/features";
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

async function Demo({
  params,
  searchParams,
}: Pick<PageProps<"/demo/[templateId]">, "params" | "searchParams">) {
  await connection();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const sample = one(sp.sample);
  const content = sample && sample in SAMPLES ? SAMPLES[sample as keyof typeof SAMPLES] : sampleContent;
  const template = await loadTemplate(await params, sp);
  return <InvitationView content={content} template={template} features={getFeatures("eksklusif")} />;
}

export default function Page(props: PageProps<"/demo/[templateId]">) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-[#f6f5f1]" aria-busy="true" />}>
      <Demo params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

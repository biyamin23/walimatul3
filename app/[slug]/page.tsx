import { InvitationPage, invitationMetadata } from "@/app/_invitation/render";

export async function generateMetadata({ params }: PageProps<"/[slug]">) {
  return invitationMetadata({ slug: (await params).slug });
}

export default function Page({ params }: PageProps<"/[slug]">) {
  return <InvitationPage by={params.then(({ slug }) => ({ slug }))} />;
}

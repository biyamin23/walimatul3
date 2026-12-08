import { InvitationPage, invitationMetadata } from "@/app/_invitation/render";

export async function generateMetadata({ params }: PageProps<"/k/[code]">) {
  return invitationMetadata({ code: (await params).code });
}

export default function Page({ params }: PageProps<"/k/[code]">) {
  return <InvitationPage by={params.then(({ code }) => ({ code }))} />;
}

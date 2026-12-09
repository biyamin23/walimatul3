import { invitationOgImage, ogAlt, ogContentType, ogSize } from "@/app/_invitation/og";

export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  return invitationOgImage({ slug: (await params).slug });
}

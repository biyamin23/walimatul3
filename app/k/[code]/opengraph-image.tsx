import { invitationOgImage, ogAlt, ogContentType, ogSize } from "@/app/_invitation/og";

export const alt = ogAlt;
export const size = ogSize;
export const contentType = ogContentType;

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  return invitationOgImage({ code: (await params).code });
}

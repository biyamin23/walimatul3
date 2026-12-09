import { NextResponse } from "next/server";
import { getDb } from "@/lib/db/client";
import { submitRsvp, type RsvpResult } from "@/lib/rsvp/submit";

const STATUS = { invalid: 400, not_found: 404, closed: 410, full: 409 } as const;

export async function POST(request: Request): Promise<NextResponse<RsvpResult>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    body = undefined;
  }
  const result = await submitRsvp(await getDb(), body);
  return NextResponse.json(result, { status: result.ok ? 200 : STATUS[result.error] });
}

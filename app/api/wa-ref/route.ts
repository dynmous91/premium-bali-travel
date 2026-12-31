import { createReference } from "@/lib/wa-tracking/reference-server";

/** Gives the browser one signed code for its next WhatsApp message. Empty while WA_REF_SECRET is not set. */
export async function POST() {
  const code = await createReference("premiumbalitravel.com");
  const headers = { "Cache-Control": "no-store" };
  return code ? Response.json({ code }, { headers }) : new Response(null, { status: 204, headers });
}

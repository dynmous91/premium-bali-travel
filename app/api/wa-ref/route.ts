import { phone } from "@/lib/business";
import { referenceRedirect, referenceResponse } from "@/lib/wa-tracking/reference-server";

const WEBSITE = "premiumbalitravel.com";

export const POST = () => referenceResponse(WEBSITE);

export const GET = (request: Request) => referenceRedirect(request, WEBSITE, [phone.slice(1)]);

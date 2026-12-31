"use client";

import type { Placement } from "@/lib/wa-tracking/types";
import { whatsappLinkProps } from "@/lib/whatsapp-link";

type Props = { url: string; placement: Placement; className: string; children: React.ReactNode };

export function WhatsAppButton({ url, placement, className, children }: Props) {
  return <a className={className} {...whatsappLinkProps(url, placement)}>{children}</a>;
}

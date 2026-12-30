"use client";

import { whatsappLinkProps } from "@/lib/whatsapp-link";

export function WhatsAppButton({ url, className, children }: { url: string; className: string; children: React.ReactNode }) {
  return <a className={className} {...whatsappLinkProps(url)}>{children}</a>;
}

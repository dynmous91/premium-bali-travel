import { waLead } from "./wa-tracking/markers";
import type { Placement } from "./wa-tracking/types";

type TrackedWindow = Window & { gtag?: (...args: unknown[]) => void };

/** Link props that open WhatsApp, record a Google Ads conversion and count the redirect. */
export const whatsappLinkProps = (url: string, placement: Placement) => ({
  ...waLead(placement),
  href: url,
  rel: "noreferrer",
  target: "_blank",
  onClick: () => {
    (window as TrackedWindow).gtag?.("event", "conversion", {
      send_to: "AW-18334126641/IASWCLrBk_4cELGksqZE",
    });
  },
});

type TrackedWindow = Window & { gtag?: (...args: unknown[]) => void };

/** Link props that open WhatsApp and record a Google Ads conversion. */
export const whatsappLinkProps = (url: string) => ({
  href: url,
  rel: "noreferrer",
  target: "_blank",
  onClick: () => {
    (window as TrackedWindow).gtag?.("event", "conversion", {
      send_to: "AW-18334126641/IASWCLrBk_4cELGksqZE",
    });
  },
});

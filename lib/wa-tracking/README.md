# WhatsApp redirect tracking

Sends one `whatsapp_redirect` event to PostHog each time a visitor who gave permission uses a WhatsApp button.
An event means a contact attempt. It does not show that a message was sent or a booking was made.

The same folder is used by iconicbalicars.com, premiumbalitravel.com and syababbalitour.com. Copy a change to all
three. Each website's hostnames, phone number and routes are in its `SiteTracking.tsx`.

## Settings

These are read when the website is built, so rebuild after changing one.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_WA_TRACKING_ENABLED` | `true` turns tracking on. Off by default. |
| `NEXT_PUBLIC_POSTHOG_TOKEN` | Public project token. It starts with `phc_`; any other key is refused. |
| `NEXT_PUBLIC_POSTHOG_REGION` | `us` (default) or `eu` |
| `NEXT_PUBLIC_WA_BOT_CHECK_ENABLED` | `true` adds the automation check. Off by default. |
| `NEXT_PUBLIC_WA_FINGERPRINT_ENABLED` | `true` adds the browser similarity key. Off by default. |
| `NEXT_PUBLIC_WA_CAMPAIGNS` | Approved `utm_campaign` values, separated by commas. Others are sent as `unknown`. |
| `NEXT_PUBLIC_WA_STAGING_HOSTS` | Extra test hostnames, separated by commas. `localhost` is always a test host. |

While tracking is off, the permission notice and the footer button are hidden too.

## Adding a WhatsApp button

- Link: spread `waLead('<placement>')` on the `<a>` or `<Link>`.
- JavaScript redirect: call `trackWhatsAppRedirect(url, '<placement>')` right before opening WhatsApp.

Never do both for the same button. New placements go in `types.ts`, new routes in `SiteTracking.tsx`.

## Location

PostHog adds an approximate location from the visitor's IP address: country, city, postal code and coordinates.
The permission notice in `consent-copy.ts` says so. Keep the two in step if this changes.

## Checking and turning off

- Tests: `npm run test:tracking` (Node 22.18 or later).
- Live: in PostHog open Activity, filter by `whatsapp_redirect` and check `website`, `environment` and
  `$geoip_country_name`. New events can take several minutes to appear. Exclude `environment = staging` from reports.
- Rollback: turn off the two optional checks first. If that is not enough, set
  `NEXT_PUBLIC_WA_TRACKING_ENABLED` to `false` and rebuild. WhatsApp links work the same either way.

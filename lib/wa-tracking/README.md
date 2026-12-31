# WhatsApp redirect tracking

Sends three events to PostHog:

- `website_visit`: once per browser session, on arrival. Carries the bot check and the browser fingerprint.
- `whatsapp_redirect`: each time a visitor uses a WhatsApp button. It means a contact attempt. It does not show that a
  message was sent or a booking was made. On a card, `item` names the car, service, tour or activity.
- `card_click`: each time a visitor uses another link or button on a card, such as its details, photos or options.
  Carries `card` (the kind), `item` and `page`.

All carry the same `visitor_id`, `bot_detected` and `fingerprint_key`, so clicks can be traced to their visit.
Tracking starts without asking. Visitors can turn it off with the footer button, and that choice is kept. This differs
from the original specification, which asked for permission first; it was changed at the owner's request.

These results only report. Nothing is blocked. `bot_detected = false` means no automation was found, not that the
visitor is genuine: a human scammer uses a normal browser. Different people can share a fingerprint.

The same folder is used by iconicbalicars.com, premiumbalitravel.com and syababbalitour.com. Copy a change to all
three. Each website's hostnames, phone number and routes are in its `SiteTracking.tsx`.

## Settings

These are read when the website is built, so rebuild after changing one.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_WA_TRACKING_ENABLED` | `true` turns tracking on. Off by default. |
| `NEXT_PUBLIC_POSTHOG_TOKEN` | Public project token. It starts with `phc_`; any other key is refused. |
| `NEXT_PUBLIC_POSTHOG_REGION` | `us` (default) or `eu` |
| `NEXT_PUBLIC_WA_BOT_CHECK_ENABLED` | Automation check. On unless this is `false`. |
| `NEXT_PUBLIC_WA_FINGERPRINT_ENABLED` | Browser similarity key. On unless this is `false`. |
| `NEXT_PUBLIC_WA_CAMPAIGNS` | Approved `utm_campaign` values, separated by commas. Others are sent as `unknown`. |
| `NEXT_PUBLIC_WA_STAGING_HOSTS` | Extra test hostnames, separated by commas. `localhost` is always a test host. |

While tracking is off, the footer button is hidden too.

## Adding a WhatsApp button

- Link: spread `waLead('<placement>')` on the `<a>` or `<Link>`.
- JavaScript redirect: call `trackWhatsAppRedirect(url, '<placement>')` right before opening WhatsApp.

- Card: spread `trackCard('<kind>', '<name>')` on its outer element. Use a name that is the same in every language.

Never do the first two for the same button. New placements go in `types.ts`, new routes in `SiteTracking.tsx`.

## Location

PostHog adds an approximate location from the visitor's IP address: country, city, postal code and coordinates.
The text behind the footer button, in `consent-copy.ts`, says so. Keep the two in step if this changes.

### `url_maps_google`

The website never sees the coordinates, so this property is made in PostHog, not in this code. It is a custom
transformation (Data management > Transformations) that must run after GeoIP:

```
let lat := event.properties?.$geoip_latitude
let lon := event.properties?.$geoip_longitude
if (lat = null or lon = null) {
    return event
}
let returnEvent := event
returnEvent.properties.url_maps_google := concat('https://www.google.com/maps/search/?api=1&query=', toString(lat), ',', toString(lon))
return returnEvent
```

Google expects latitude first. The point is the estimated area of the internet connection, not the visitor's address.

## Checking and turning off

- Tests: `npm run test:tracking` (Node 22.18 or later).
- Live: in PostHog open Activity, filter by `whatsapp_redirect` and check `website`, `environment` and
  `$geoip_country_name`. New events can take several minutes to appear. Exclude `environment = staging` from reports.
- Rollback: turn off the two optional checks first. If that is not enough, set
  `NEXT_PUBLIC_WA_TRACKING_ENABLED` to `false` and rebuild. WhatsApp links work the same either way.

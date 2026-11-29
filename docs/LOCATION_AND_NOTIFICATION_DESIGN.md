# Location and Notification Design

## 1. Location model
| Value | Stored | Visible to |
|---|---|---|
| Exact point, address, instructions | `activity_private_locations` | host, accepted (window), audited staff |
| Public point (grid-snapped) | `activities.public_point` | everyone |
| Area label | `activities.area_label` | everyone |
| User saved area (snapped) | `user_settings.home_point` | that user only |
| Searcher position | **not stored** | – |

**Snapping:** `lat' = floor(lat/0.01)*0.01 + 0.005`, same for longitude. Maximum displacement is under about 800 m. Maps draw a circle of 800 m radius, never a pin. The grid is deterministic so repeated activities at one venue reveal nothing more. Limitation: in sparse areas a circle can still suggest a particular building; the UI tells hosts not to use a private home as the meeting point.

**Geospatial strategy:** PostGIS `geography(Point,4326)`, GiST indexes, `ST_DWithin` for radius, `ST_Distance` for ordering, `&&` with a bounding box for map view.

## 2. Getting location
Browser Geolocation API, only after a user tap, one-shot (`getCurrentPosition`), never `watchPosition`, no background access. The chosen centre is kept in the browser only. Fallback: place search (LOC-01) or drag the map. Search coordinates are sent as query parameters, so request logging must strip query strings on discovery and geo routes.

## 3. Maps provider
MapLibre GL with MapTiler tiles and geocoding. MapTiler's free plan is for non-commercial use (5,000 sessions, 100,000 requests per month); a commercial launch needs a paid plan (Flex listed at $30/month). The public OpenStreetMap Nominatim service must not be used for autocomplete. Keep attribution visible. Restrict the browser key by domain.

## 4. Notification pipeline
```
service tx → outbox → dispatcher → resolve recipients → filter (blocks, preferences, account type)
  → upsert in-app (grouped) → socket emit → push job (quiet hours) → email job (essential only)
```
Authorisation is re-checked at dispatch time and at open time: a deep link never grants access.

## 5. Nearby fan-out
On publish: select members with `nearby_enabled`, matching category, `ST_DWithin(home_point, public_point, radius_km*1000)`, not blocked, not host, under 5 today. Insert into `nearby_deliveries` (unique) first, then notify. Batches of 500. Skip if the activity starts in under 15 minutes, is full or was cancelled. Held activities are notified only once cleared.

## 6. Web Push
- Standard Push API with VAPID using the `web-push` library; no third-party push vendor.
- Requirements: HTTPS, service worker, web app manifest with `display: standalone`.
- **iOS/iPadOS:** 16.4+ and only after the site is added to the Home Screen and opened from there. Show instructions instead of a dead button.
- Permission is requested only from a button tap after an explanation. If denied, show how to change it in browser settings.
- Subscription is tied to the session; logout removes it. `404/410` responses delete it; other failures back off and delete after 10.
- Payload: `{title, body, url, tag}` under 3 KB. `tag` collapses chat and social bursts. Content rules: BR-NOTIF-05.
- Quiet hours delay non-urgent push; cancellations and changes within 3 hours of start ignore quiet hours.
- Delivery is not guaranteed; in-app is the source of truth.

## 7. Preferences
Groups: Requests and participation; Activity changes; Messages; Reminders; Nearby; Social (likes, comments, follows, tags, memories). Each group has a push toggle; social groups also have an in-app toggle. Nearby adds category list, radius, saved area and quiet hours. One-time users have none of this and receive only the transactional items for their activity.

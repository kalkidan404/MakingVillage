# Testing Strategy

## Levels
| Level | Tool | Covers |
|---|---|---|
| Unit | Vitest | policies, state machines, snapping, validators |
| API integration | Vitest + Supertest on **real PostgreSQL+PostGIS** (Docker) | every endpoint: success, validation, authn, authz, rule errors |
| Component | Testing Library | forms, state-aware buttons, UI states |
| End to end | Playwright (mobile and desktop viewports) | critical journeys |
| Accessibility | axe in component and E2E, plus manual keyboard and screen-reader pass | WCAG 2.2 AA |
| Load | k6 | discovery, feed, accept concurrency |
| Manual device | real iPhone and Android | upload, playback, push, install |

External providers are replaced by fakes in CI; a small tagged suite runs against sandbox accounts on staging. The database is never mocked in integration tests.

## Mandatory security and integrity suites
1. **Location leak:** for every endpoint, share page, notification, push payload, socket event and export of another user, assert the fixture's exact coordinates and address strings never appear for guest, stranger, pending, rejected, left, removed, expired.
2. **Overbooking:** 50 parallel accepts for 1 spot (and 20 for 5 spots) → exactly the capacity succeeds; counter equals accepted rows. Repeat with concurrent leave, capacity edit and cancel.
3. **Duplicates:** parallel join, like, follow, message retry produce one row.
4. **Visibility matrix:** every visibility × viewer type × block × host cap × time rule × moderation state, across post, feed, profile, memory, comments, likes, playback, share.
5. **Authorisation sweep:** route inventory test; ID-swapping (IDOR) test per resource.
6. **Media:** fixtures with GPS EXIF and video location atoms; delivered files contain none (video checked against the real provider on staging with ffprobe).
7. **Session:** rotation, reuse detection, CSRF, CORS, cookie flags.
8. **Notification consent:** one-time user never receives nearby, social or push.

## Gates
Pull request: lint, type check, unit, integration, build. Merge to main: plus E2E on staging. A task is `DONE` only when its acceptance criteria pass and its tests are committed and green. Coverage target [REC]: 90% of lines in policy and service files for participation, location, visibility and auth; no global percentage target.

## Critical E2E journeys
E1 guest browse → register → return to activity. E2 host creates → member requests → accept → location visible → chat. E3 one-time participation. E4 cancel removes location. E5 block. E6 publish photo to memory, privacy change. E7 video upload to feed playback. E8 report → moderator removes. E9 theme and keyboard navigation.

## Test data
Factories; a geographic fixture set around one test city with known distances; a controllable clock for time rules.

## Domain cases that must exist
| Domain | Cases |
|---|---|
| Accounts | under-18 and exact 18th-birthday boundaries; expired and sixth code attempt; member email through one-time and code endpoints gets no code (SR-17); code without or with another browser's pending cookie (SR-18); refresh reuse; password change ends other sessions |
| Activities | start and end boundaries; daylight-saving time zone; spots below accepted count; version conflict; quotas; idempotent repeat |
| Discovery | points just inside and outside the radius; antimeridian and high-latitude fixtures for snapping and bbox; cursor stability when rows are added |
| Participation | every allowed and forbidden transition; fourth re-request; join close with and without late join; block during pending and accepted |
| Notifications | quiet hours across midnight; daily nearby cap; duplicate outbox delivery; dead push subscription |
| Messaging | duplicate clientId; lifecycle timings with a controlled clock; removal while connected |
| Moderation | auto-hold threshold; suspension side effects; audit row for every private read |
| Media | wrong magic bytes, oversize pixels, interrupted resumable upload, missed webhook, forged webhook, deletion during processing |
| Moments | two-hour rule, host cap lowered then raised, activity cancelled after posts exist (BR-MOM-16), declined tag stays invisible |

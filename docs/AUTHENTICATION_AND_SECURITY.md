# Authentication and Security

## 1. Sessions
| Item | Design |
|---|---|
| Password hashing | Argon2id (memory ≥19 MiB, iterations ≥2) |
| Access token | JWT, 10 min, claims `sub`, `sid`, `tv` (token version), `type`; signed with a pinned algorithm; cookie `mv_at` |
| Refresh token | 256-bit random, stored **hashed**, 30 days sliding (one-time: 7), rotated on each use; cookie `mv_rt`, path `/api/v1/auth` |
| Cookie flags | `HttpOnly; Secure; SameSite=Lax`, host-only on the API host |
| Reuse detection | reusing a rotated token (outside a 10 s grace) revokes the whole family |
| Revocation | logout, password reset, ban: revoke sessions and bump `token_version`; sensitive routes also check the session row |
| CSRF | Origin allow-list + double-submit: host-only `mv_csrf` cookie on the API, token also returned in the body of EP-AUTH-16 and sent as `X-MV-CSRF` |
| Pending flow | `mv_pending`: host-only, HttpOnly, 10 min; binds an emailed code to the browser that asked for it |

**Deployment requirement:** web and API must share a registrable domain (for example `app.example.com` and `api.example.com`). Default `*.vercel.app` + `*.onrender.com` addresses are cross-site, and browsers that block third-party cookies would break sign-in. Locally, use the Vite proxy so requests are same-origin.

No cookie uses a `Domain` attribute, so staging and production cookies cannot leak into or overwrite each other.

## 2. Authentication flow
Register/one-time → code emailed → verify in the same browser → session. A code alone never signs in a member or staff account (BR-AUTH-09); members use their password, staff use password then code. Login → session. Access expiry → refresh → retry. Reset → all sessions revoked. Responses never reveal whether an email is registered. The age check happens before any account is created.

## 3. Authorisation
Deny by default. Every route declares its policy; a test enumerates routes and fails if one has none. Resource ownership is checked in the service layer using IDs loaded from the database, never from client claims.

| Resource | Guest | One-time | Member | Host | Accepted | Staff |
|---|---|---|---|---|---|---|
| Public activity | read | read | read | manage own | read | read, remove |
| Exact location | – | if accepted | if accepted | yes | yes (window) | case only, audited |
| Join request | – | create own | create own | decide | – | – |
| Chat | – | if accepted | if accepted | yes | yes | reported content only |
| Public Moments | read | read | read, like, comment | – | – | moderate |
| Participant Moments | – | read if accepted | read if accepted | yes | yes | reported only |
| Reports/blocks | – | create | create | – | – | review reports |

## 4. Backend security rules (must all have tests)
- **SR-01** No response except ACT-06, ACT-02 and audited staff views contains exact coordinates, address or instructions.
- **SR-02** ACT-06 re-checks participation on every request; `no-store`.
- **SR-03** Public distance uses only the public point.
- **SR-04** Capacity changes happen only inside the locked transaction.
- **SR-05** Chat REST and socket delivery re-check membership; revoked users are removed from rooms immediately.
- **SR-06** Post visibility is computed only by the shared visibility rule; hidden content returns 404.
- **SR-07** Signed media URLs are issued only after a visibility check.
- **SR-08** Media ownership is verified before attach, modify or delete.
- **SR-09** Block relationships filter every list, search, feed, notification and socket event.
- **SR-10** All input is validated with strict Zod schemas; only parameterised SQL.
- **SR-11** User text is rendered as text (no HTML); strict Content-Security-Policy, `nosniff`, HSTS, `frame-ancestors 'none'`, restrictive `Referrer-Policy` and `Permissions-Policy` (geolocation self).
- **SR-12** CORS allows only configured web origins, with credentials.
- **SR-13** Webhooks are authenticated and treated as hints; state is re-fetched.
- **SR-14** Outbound requests go only to configured providers; push endpoints are allow-listed (SSRF).
- **SR-15** Secrets only in environment stores; never in the client bundle or repository.
- **SR-16** Staff routes require role checks on every call; staff accounts require a second factor (emailed code at login).
- **SR-17** Code-only sign-in is impossible for member and staff accounts, including through the one-time and resend endpoints.
- **SR-18** A verification code works only with its matching pending-flow cookie; pending credentials are never applied by any other flow.
- **SR-19** A child-safety match or an unavailable detection step never results in visible media; production uploads stay disabled until the step is configured.

## 5. Rate limits [REC] (stored in Postgres via `rate-limiter-flexible`)
| Action | Limit |
|---|---|
| Register / one-time / forgot / code | 5 per hour per IP; 3 per hour per email |
| Login | 10 per 15 min per IP+email, then delay |
| Code verify | 5 attempts per code |
| Activity create | BR-ACT-01 |
| Join requests | 30 per day |
| Messages | 30 per minute |
| Comments | 10 per minute, 200 per day |
| Likes / follows | 60 per minute; follows 100 per day |
| Reports | 20 per day |
| Uploads | BR-MEDIA-04 |
| Geocode | 30 per minute per IP |
| Anonymous reads | 120 per minute per IP |
Configure Express `trust proxy` correctly for Render so limits key on the real client IP.

## 6. Upload security
Server-issued, single-object, short-lived credentials; size and type enforced at issue and re-verified after upload; content sniffing; pixel-bomb limit; no SVG or HTML; processed in the worker, never served from `incoming`; random object names.

## 7. Privacy
Data minimisation; coordinates not logged; retention as in BUSINESS_RULES; export and deletion self-service; consent for location, push and wider sharing; no third-party advertising trackers; privacy policy and terms must be written by a qualified person before launch. **Legal items to confirm [D-19]:** data protection law for the launch country (if Kenya, the Data Protection Act 2019 including regulator registration), international transfer of data to hosting providers, and obligations for reporting child sexual abuse material.

## 8. Moderation limits to understand
The recommended free screening model covers only some harm categories for images, and it is **not** a child-sexual-abuse-material detector. Before public media upload opens: choose a hash-matching service or provider that covers it, define the reporting procedure, and name who reviews the queue [D-17, D-10].

## 9. Abuse prevention
Bot challenge on unauthenticated writes; email verification; disposable-domain list; new-account limits (first 48 h: half of the limits above); automatic hold when a user receives 3 reports from distinct users in 24 h; ban evasion check on email hash.

## 10. Supply chain and operations
Lockfile, dependency audit and secret scanning in CI; least-privilege database role for the app (no superuser); separate credentials per environment; documented secret rotation; backups and restore test.

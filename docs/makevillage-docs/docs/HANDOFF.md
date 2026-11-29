# Final Handoff Report

## 1. Files created (`docs/`)
README, HANDOFF, DECISIONS, TRACEABILITY (additions), and the 15 requested: PROJECT_OVERVIEW, PRODUCT_REQUIREMENTS, USER_FLOWS, FEATURE_SPECIFICATIONS, BUSINESS_RULES, DATABASE_DESIGN, API_SPECIFICATION, SYSTEM_ARCHITECTURE, AUTHENTICATION_AND_SECURITY, LOCATION_AND_NOTIFICATION_DESIGN, UI_UX_REQUIREMENTS, TESTING_STRATEGY, DEPLOYMENT_GUIDE, MILESTONES, TASKS.

## 2. Product
Guests browse nearby activities. Members create them; members and one-time users ask to join; hosts accept or reject within a hard capacity. Accepted people see the exact meeting point and chat. Afterwards members share photos and short videos to a collaborative activity memory, and public Moments lead others back to discovery.

## 3. Architecture
React/Vite PWA on Vercel; Express modular monolith plus one worker on Render; Supabase Postgres with PostGIS and Supabase Storage for images; Bunny Stream for video; pg-boss, Socket.IO and rate limits all backed by Postgres (no Redis).

## 4. Database
Identity and settings; activities with exact location in a separate table; a single `participations` state machine with history; conversations and messages; notifications and push; posts, media assets, comments, likes, follows, tags, memories; blocks, reports, cases and actions; outbox and security events. Capacity is protected by row locks and a CHECK constraint.

## 5. API
97 REST endpoints under `/api/v1` with shared Zod schemas, one error envelope, cursor pagination, cookie auth with CSRF protection, named response schemas, plus delivery-only Socket.IO events.

## 6. Moments
Posts are tied to activities the author took part in. Visibility is Public, Followers, Participants (default) or Private, narrowed by host cap, a delay until 2 hours after the activity ends, moderation and blocks. A memory is the set of contributions, each still owned by its author. Images are stripped and re-encoded; video is uploaded directly to Bunny, screened, and streamed over HLS with short-lived tokens.

## 7. Visual identity
**Twilight, Neon & Human Connection.** Fraunces headings, Plus Jakarta Sans interface.

| Token | Dark | Light |
|---|---|---|
| Background | #101820 | #F5F7F8 |
| Surface | #192630 | #FFFFFF |
| Elevated | #243541 | #EAF0F3 |
| Primary text | #F4F3EF | #172630 |
| Secondary text | #B5C2C9 | #52636D |
| Coral | #FF7058 | #EF654F |
| Orange | #FF9B50 | #E98B45 |
| Blue | #55B8E8 | #368DBD |
| Mint | #83C9A5 | #438B70 |
| Border | #354752 | #D8E1E6 |

Derived tokens in UI_UX_REQUIREMENTS section 1 fix measured contrast failures [D-20].

## 8. Milestones
15 (M0–M14); details in MILESTONES.md.

## 9. Tasks: 113, all NOT_STARTED, broken into 484 checkable steps
| M0 | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12 | M13 | M14 |
|--|--|--|--|--|--|--|--|--|--|--|--|--|--|--|
| 6 | 6 | 10 | 9 | 10 | 7 | 9 | 8 | 5 | 10 | 5 | 13 | 5 | 3 | 7 |

| Domain | Tasks | Domain | Tasks |
|--|--|--|--|
| OPS | 9 | NOTIF | 8 |
| UI | 6 | MSG | 5 |
| AUTH | 10 | SAFE | 4 |
| PROF | 8 | MOD | 4 |
| ACT | 11 | PRIV | 2 |
| DISC | 7 | MOM | 17 |
| JOIN | 9 | MEDIA | 6 |
| TEST | 4 | MEM | 3 |

## 10. Important architectural decisions
See DECISIONS section B. Three change or constrain your proposal:
1. **Video goes to Bunny Stream**, not Supabase Storage.
2. **Pin Prisma 7.** A plain install currently gets the Prisma 8 release candidate.
3. **A custom domain is required** so web and API are same-site.

Also: Vercel Hobby does not allow commercial use, and free Render services sleep.

## 11. Decisions needing your input
All are in DECISIONS section A (D-01 to D-27), each with a default. Settle these first: **D-01** launch market, **D-23** domain, **D-04** one-time user limits, **D-05** gender preference enforcement, **D-15** video provider, and before public uploads **D-10** and **D-17** (who moderates; child-safety detection) and **D-19** (legal).

## 12. External services
Vercel, Render, Supabase, Bunny Stream, MapTiler, OpenAI moderation, a child-safety hash-matching service (blocks MV-MEDIA-006) (not yet chosen), an email provider, browser push services, Cloudflare Turnstile, Sentry, a domain registrar, GitHub.

## 13. Human setup required
- Accounts and billing for each service above.
- Domain and DNS (app, api, email SPF/DKIM/DMARC).
- Secrets listed in DEPLOYMENT_GUIDE: database URLs, JWT secret, code pepper, IP salt, Supabase service key, Bunny keys and webhook secret, VAPID keys, email key, moderation key, MapTiler keys, Turnstile keys, Sentry DSNs.
- First admin account, named moderator, terms and privacy policy, any regulator registration.
Enter secrets directly into provider dashboards; do not paste them into chats or the repository.

## 14. Recommended order
M0 → M1 and M2 in parallel → M3 → M4 → M5 → M6 → M7 → M8 → M9 → M10 → M11 → M12 → M13 → M14. Parallel work inside each milestone is listed as waves in MILESTONES.md. For an early activities-only beta after M9, bring forward MV-OPS-007, 008 and 009 and the relevant test tasks.

## 15. Instructions for Antigravity
1. Put `docs/` at the repository root.
2. Read README, PROJECT_OVERVIEW, DECISIONS, BUSINESS_RULES, SYSTEM_ARCHITECTURE, AUTHENTICATION_AND_SECURITY, DATABASE_DESIGN, then MILESTONES.
3. Confirm the open decisions that block M0–M2 with the owner.
4. Work one task at a time, starting with `MV-OPS-001`, following the rules at the top of TASKS.md.
5. Set the status to IN_PROGRESS, then DONE only after tests pass; tick the box.
6. Stop at the end of each milestone, demonstrate on staging and report.
7. Never change a rule, contract or token silently; propose the document change first.

Suggested first prompt:
> Read docs/README.md and docs/HANDOFF.md. Implement only MV-OPS-001 from docs/TASKS.md, meeting its acceptance criteria and tests. Then stop and report.

## Review changes (29 November 2026)
- **Sign-in bypass closed:** an emailed code could sign in a member or staff account without the password (BR-AUTH-09, SR-17).
- **Account pre-hijack closed:** pending credentials are now bound to the browser that asked for the code (BR-AUTH-10, SR-18).
- **CSRF made workable:** signed-out visitors had no way to obtain a token, and a shared cookie domain would have mixed staging and production (EP-AUTH-16).
- **Screening gaps:** avatars, covers and profile text were never screened; child-safety detection had no task (BR-SAFE-09/10, MV-MEDIA-006).
- **Missing behaviour:** posts on an activity cancelled after it started (BR-MOM-16), password change, one-time re-authentication, appeals [D-26], email change [D-27].
- **Detail added:** response schemas, per-screen layouts and states, domain test cases, task steps.

## How this was checked, and its limits
- Scripted: every requirement, business rule, security rule and endpoint is cited by or mapped to at least one task; every endpoint appears in a user flow; task dependencies exist, have no cycles and never point to a later milestone; every task has all fields and is NOT_STARTED; milestone waves respect dependencies.
- Contrast ratios were calculated from the hex values.
- Not done: no independent human or separate-agent review (the review above was a second pass, not an outside one), no code or prototype to validate the design, and traceability shows that a task exists, not that it is sufficient.
- Prices and plan limits were checked by web search on 28 November 2026, partly from third-party summaries, and not re-verified in the review pass. On 29 November the Prisma release tag and the colour contrast figures were re-checked. Re-check before paying. Cost examples are assumptions.
- Nothing here is legal advice.

## Sources
- [Bunny Stream pricing](https://docs.bunny.net/stream/pricing) · [Bunny Stream security](https://bunny.net/docs/stream/security)
- [Cloudflare Stream pricing](https://developers.cloudflare.com/stream/pricing/)
- [Supabase pricing](https://supabase.com/pricing) · [Supabase connection methods](https://supabase.com/docs/guides/database/connecting/connecting-to-postgres)
- [Render free services](https://render.com/docs/free) · [Render with Supabase](https://render.com/articles/how-to-connect-a-render-service-to-supabase-postgres)
- [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
- [Prisma release status](https://www.prisma.io/docs/orm/release-status) · [Prisma and PostGIS](https://prisma.io/docs/orm/prisma-client/using-raw-sql/safeql)
- [Web Push on iOS](https://documentation.onesignal.com/docs/web-push-for-ios)
- [Nominatim usage policy](https://operations.osmfoundation.org/policies/nominatim/) · [Map API plan comparison](https://apidog.com/blog/free-maps-api/)
- [Content moderation options](https://parallel.ai/articles/content-moderation-api)

# Decisions

## A. Needs your approval
The default is already written into the specification. Reply with the ID to change one. **Blocks** shows the latest point by which it must be settled.

| ID | Question | Recommended default | Blocks |
|---|---|---|---|
| D-01 | Launch country, city and language? Affects law, map defaults, delivery cost and support hours. | One city, English, metric. Your time zone suggests Kenya; not assumed anywhere in code. | M0 (hosting region) |
| D-02 | Verification method? | Email code only; no SMS or ID check. Weaker against fake accounts. | M2 |
| D-03 | Age assurance? | Self-declared date of birth. Check whether your market requires more. | M2 |
| D-04 | What can one-time users do? | Join only; no creating, posting, liking, push. | M2 |
| D-05 | Is preferred participant gender enforced? | Advisory only. Enforcing needs gender disclosure that cannot be verified. | M4 |
| D-06 | Discovery radius? | 1–100 km, default 10. | M5 |
| D-07 | Direct messages, including host ↔ applicant before acceptance? | None; applicants have a 300-character note. | M8 |
| D-08 | Default Moment visibility? | Activity participants. | M11 |
| D-09 | Pre-publication review of new creators' video? | First 3 videos human-reviewed. | M11 |
| D-10 | Who moderates, and response times? | You or a named person; 4 h urgent, 24 h otherwise. | M9 |
| D-11 | Must every post link to an activity the author took part in? | Yes. | M11 |
| D-12 | Should push show message text or names? | Generic body only. | M7 |
| D-13 | Follower approval default? | On. Follower counts private. | M10 |
| D-14 | How long can memories receive contributions? | 30 days after the activity ends. | M13 |
| D-15 | Video provider (changes the proposed Supabase-only storage)? | Bunny Stream. | M11 |
| D-16 | Maps provider? | MapLibre + MapTiler (paid at commercial launch). | M4 |
| D-17 | Screening provider and child-safety hash matching? | OpenAI moderation for first-pass screening, plus a separate child-safety solution chosen before public upload. | M11 |
| D-18 | Email provider? | Resend. | M2 |
| D-19 | Legal review, terms, privacy policy, data protection registration? | Engage a qualified adviser before any public beta. | M14 |
| D-20 | Accept derived accessibility colours and dark text on coral buttons? | Yes; the approved tokens are unchanged. | M1 |
| D-21 | Budget for paid plans (Vercel, Render ×2, Supabase, MapTiler, domain)? | Free tiers for local development; paid before launch. | M14 |
| D-22 | Can guests view public Moments? | Yes, read only. | M10 |
| D-23 | Domain name? | Required before staging sign-in works. | M0 |
| D-24 | May activities be commercial or paid? | No in the first release. | M4 |
| D-25 | Release Moments with the first public launch, or launch activities first? | Build in milestone order; you may open a private activities-only beta after M9. | M9 |

## B. Recommended architectural decisions
| ID | Decision | Reason |
|---|---|---|
| A-01 | Modular monolith + one worker | simplest thing that can grow |
| A-02 | Queue, rate limits and socket fan-out in Postgres | no Redis to run |
| A-03 | One `participations` table | one state machine, no drift |
| A-04 | Row lock + CHECK constraint for capacity | prevents overbooking |
| A-05 | Exact location in its own table | prevents accidental selection |
| A-06 | Deterministic grid snapping | resists averaging and trilateration |
| A-07 | Contributions are posts | ownership and privacy follow the author |
| A-08 | Managed video platform behind an interface | no transcoding farm; replaceable |
| A-09 | `posts.activity_id` nullable, required by rule | broader posting later without redesign |
| A-10 | Same-site custom domain with cookie auth | reliable across browsers |
| A-11 | Prisma 7 pinned, raw SQL for geography | v8 not yet stable |
| A-12 | Outbox pattern | no lost or phantom notifications |

## C. Future enhancements
Native apps; direct messages; phone/ID verification; recurring activities; waitlist; co-hosts; check-in and reliability signals; ratings; general posts; recommendation ranking; auto-captions; video editing and audio; localisation; payments.

## D. Added during review
| ID | Question | Recommended default | Blocks |
|---|---|---|---|
| D-26 | How can someone appeal a moderation action? | Reply to the notice email; the decision is recorded on the case. No in-app appeal screen yet. | M9 |
| D-27 | Can users change their account email? | Not in the first release; handled manually after identity checks. | M2 |

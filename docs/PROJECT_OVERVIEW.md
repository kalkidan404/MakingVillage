# MakeVillage: Project Overview

**Tagline:** Good things happen together.
**Core message:** Find your people. Make something happen.
**Type:** Location-based activity discovery, participation and social experience platform (responsive web app, installable as a PWA).

## 1. Problem and promise
People often want to do something and lack company. MakeVillage turns that intention into a plan: post what you want to do, let nearby people ask to join, choose who comes, meet, then keep the memories.

**Product loop:** Discover → Participate → Create memories → Share → Inspire others → Discover again.

## 2. What it is not
Not a dating app, not a ticketing platform, not a general social network. Consequences that must be preserved:
- No swiping, matching, "likes" on people, or browsing a directory of people.
- No payments or tickets.
- Moments posts are tied to activities. Follower counts are not a public status signal.

## 3. Actors
| Actor | Definition |
|---|---|
| Guest | Not signed in. Browses activities and public Moments. |
| One-time user | Verified email and age, no password, temporary. Participates; no permanent presence. |
| Member | Persistent account (called "persistent account user" in the brief). |
| Host | Member who created an activity (a role per activity). |
| Participant | User accepted into an activity (a role per activity). |
| Creator | Member who publishes Moments. |
| Viewer | Anyone browsing Moments without joining activities. |
| Moderator / Admin | Staff with moderation permissions. |

## 4. Scope of the first release
**In:** activity discovery, creation and management; join requests; approximate/exact location privacy; accounts including one-time participation; in-app, Web Push and essential email notifications; activity group chat; blocking, reporting, moderation console; Moments (photos, short videos, vertical feed, likes, comments, follows, tags, collaborative memories); dark and light themes.

**Future (not to be built now):** native mobile apps; direct messages; payments; SMS/phone or ID verification; recurring activities; waitlists; co-hosts; ratings and attendance check-in; posts not linked to an activity; ranked recommendations; languages other than English; live video; music library or video editing.

## 5. How to read this documentation
| Label | Meaning |
|---|---|
| **[CONFIRMED]** | Stated in your product brief. |
| **[REC]** | Architectural or design recommendation by the specification author. Build it unless you change it. |
| **[D-nn]** | Needs your approval. A recommended default is written in; see `DECISIONS.md`. |
| **[FUTURE]** | Outside initial scope. |

Requirement IDs (`FR-…`, `NFR-…`) live in `PRODUCT_REQUIREMENTS.md`, rule IDs (`BR-…`) in `BUSINESS_RULES.md`, endpoint IDs (`EP-…`) in `API_SPECIFICATION.md`, task IDs (`MV-…`) in `TASKS.md`.

**Precedence when documents disagree:** BUSINESS_RULES → AUTHENTICATION_AND_SECURITY → DATABASE_DESIGN → API_SPECIFICATION → other documents → TASKS. Report the conflict; do not silently pick.

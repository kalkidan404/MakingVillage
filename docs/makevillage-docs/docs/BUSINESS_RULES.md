# Business Rules

All rules are enforced by the backend. Frontend checks are convenience only. `[D-nn]` marks a default awaiting your approval.

## Accounts
- **BR-AUTH-01** Age: date of birth is required at registration and must be 18+. Under-18 attempts are rejected; the email hash is blocked from retrying for 24 hours. This is self-declaration, not verification [D-03].
- **BR-AUTH-02** Verification: email must be verified (6-digit code, 10-minute expiry, 5 attempts) before any write action except completing verification [D-02].
- **BR-AUTH-03** Account types: `ONE_TIME` and `MEMBER`. Guest means no account.
- **BR-AUTH-04** One-time users may: browse, request to join (max 2 open participations), use that activity's chat, view its exact location once accepted, view its memory, block, report, receive in-app and essential email notices for that activity.
- **BR-AUTH-05** One-time users may not: create activities, post, comment, like, follow, upload an avatar, receive nearby or social notifications, or register push subscriptions [D-04].
- **BR-AUTH-06** A one-time account is anonymised 30 days after its last participation ends (or 7 days after creation if it has none). It may be upgraded to `MEMBER` at any time before that by setting a password and username.
- **BR-AUTH-07** Passwords: 10–128 characters, checked against a common/breached list.
- **BR-AUTH-08** Account deletion: 14-day grace period (cancel by logging in), then anonymise profile, delete posts, comments, media, likes, follows, push subscriptions; messages remain attributed to "Deleted member"; reports and moderation records are retained 12 months. Deleting cancels the user's future hosted activities immediately.
- **BR-AUTH-09** An emailed code on its own signs in **only** a `ONE_TIME` account. A `MEMBER` or staff email submitted to the one-time or code flows receives a "you already have an account" email (log in or reset the password) and no code. The public response is identical in every case.
- **BR-AUTH-10** Credentials submitted at registration stay pending until verified, and the code is bound to the browser that started that flow. Someone else registering the same address cannot attach their password to the owner's verification.
- **BR-AUTH-11** A signed-in member can change their password by giving the current one; all other sessions end. Changing the account email is not offered in the first release [D-27].

## Profile and gender
- **BR-PROF-01** Username: unique, case-insensitive, 3–24 of `a-z 0-9 _`; reserved words refused. Members only.
- **BR-PROF-02** Profile gender is optional: `WOMAN`, `MAN`, `NON_BINARY`, `SELF_DESCRIBED`, or unset. Visibility `PRIVATE` (default) or `ON_PROFILE`.
- **BR-PROF-03** Host gender on an activity is a separate, optional, per-activity disclosure. It is never auto-filled onto a public activity without the host choosing it.
- **BR-PROF-04** Preferred participant gender: `MEN`, `WOMEN`, `EVERYONE` or unset (same meaning as everyone). It is **advisory**: displayed as "Host hopes to meet: …", never used to block or auto-reject requests, and applicants are never required to disclose gender [D-05].
- **BR-PROF-05** Date of birth is never exposed to other users.

## Activities
- **BR-ACT-01** Only verified members can create activities. Max 10 upcoming hosted activities; max 5 created per 24 h.
- **BR-ACT-02** Fields: title 5–80; description 10–2000; requirements ≤500; public area label 3–80; meeting instructions ≤300.
- **BR-ACT-03** Time: `startAt` between now − 5 min and now + 90 days. `endAt` optional; default `startAt + 2 h`; must be after start and within 72 h of it. IANA time zone stored. "Spontaneous" = starts within 3 hours (derived label, not a separate type).
- **BR-ACT-04** Capacity: `existingCount` = people already going, including the host, 1–50. `spotsNeeded` = additional people sought, 1–50. Remaining = `spotsNeeded − acceptedCount`.
- **BR-ACT-05** Stored status: `PUBLISHED`, `COMPLETED`, `CANCELLED`, `REMOVED`. Displayed state is derived: Open, Full, Closed (host paused requests), In progress, Ended, Cancelled. No server-side drafts; the client keeps an unsent draft.
- **BR-ACT-06** Joining closes at `startAt` unless the host enables "late joining", in which case it closes at `endAt`.
- **BR-ACT-07** Host may edit while `PUBLISHED` and before `endAt`. `spotsNeeded` cannot drop below `acceptedCount`. Changes to start time, end time or exact location are **material**: accepted and pending users are notified, and the activity shows "Updated".
- **BR-ACT-08** Host may cancel before `endAt` with an optional reason. Cancellation is irreversible, expires pending requests, revokes exact-location access immediately and notifies pending and accepted users.
- **BR-ACT-09** A job marks `PUBLISHED` activities `COMPLETED` after `endAt`; pending requests become `EXPIRED`.
- **BR-ACT-10** Custom categories: 3–30 characters, normalised to a unique slug. Usable immediately on the creator's activity as `PENDING`; appears in public filter lists only after moderator approval. Text is screened.
- **BR-ACT-11** Activities cannot be hard-deleted by users. Cancelled or completed activities leave public discovery.
- **BR-ACT-12** Prohibited: illegal activity, sexual services, paid or ticketed offers, recruitment or sales promotions.

## Location
- **BR-LOC-01** Exact location (point, address, instructions) is stored separately from the activity row and returned only to: the host; `ACCEPTED` participants while the activity is not cancelled/removed and until 24 h after `endAt`; moderators handling a report (audited).
- **BR-LOC-02** The public point is derived by the server by snapping the exact point to the centre of a fixed 0.01° grid cell. Clients cannot set it. Never random per request (averaging attack).
- **BR-LOC-03** All public distance filtering, sorting and display uses the public point only. Distances are displayed rounded ("about 2 km").
- **BR-LOC-04** The public area label is host-written; the server rejects labels containing coordinates, and the UI warns against street numbers or home addresses.
- **BR-LOC-05** A searcher's coordinates are used for the request and not stored or logged. A saved "home area" is stored only on explicit opt-in, snapped to the same grid.
- **BR-LOC-06** Radius 1–100 km, default 10 km [D-06].

## Participation
- **BR-JOIN-01** One participation record per (activity, user). Statuses: `PENDING`, `ACCEPTED`, `REJECTED`, `WITHDRAWN`, `LEFT`, `REMOVED`, `EXPIRED`.
- **BR-JOIN-02** Transitions (anything else is rejected with `INVALID_STATE`):

| From | To | Actor | Condition |
|---|---|---|---|
| none | PENDING | user | activity open, not host, no block either way |
| PENDING | ACCEPTED | host | activity PUBLISHED, before join close, remaining > 0 |
| PENDING | REJECTED | host | |
| PENDING | WITHDRAWN | user | |
| PENDING | EXPIRED | system | cancel, completion, join close, block |
| ACCEPTED | LEFT | user | before endAt |
| ACCEPTED | REMOVED | host / moderator | before endAt |
| WITHDRAWN, LEFT | PENDING | user | max 3 requests in total per activity |

`REJECTED`, `REMOVED` and `EXPIRED` are final for that activity.
- **BR-JOIN-03** Accepting is one database transaction that locks the activity row; `acceptedCount` can never exceed `spotsNeeded` (also a database CHECK).
- **BR-JOIN-04** When an activity is full, new requests are refused with `ACTIVITY_FULL`. Existing pending requests stay pending until join close, so the host can accept one if a place frees up.
- **BR-JOIN-05** Optional request note ≤300 characters, visible to the host only.
- **BR-JOIN-06** A user can have at most 20 pending requests.
- **BR-JOIN-07** Leaving or removal immediately revokes exact location and chat access. Removal may carry a private reason; the removed user is told only that they were removed.
- **BR-JOIN-08** Applicant profile shown to the host: name, avatar, bio, gender only if `ON_PROFILE`, member-since month, count of completed activities.
- **BR-JOIN-09** Accepted participants see each other's name and avatar. The public sees only counts and the host card.
- **BR-JOIN-10** Overlapping-time participation is allowed; the UI warns.

## Notifications
- **BR-NOTIF-01** Nearby notifications are off by default and require: member account, opt-in, a saved home area, radius.
- **BR-NOTIF-02** Nearby matching: public point within radius, category subscribed (or "all"), not own activity, no block, spots remaining. Max 5 nearby alerts per user per day; one per activity; respects quiet hours (default 22:00–07:00 local) for push.
- **BR-NOTIF-03** In-app records are always created for transactional events. Push and social categories are user-controllable.
- **BR-NOTIF-04** Essential email (verification, reset, accepted, cancelled, material change, account/moderation actions) is sent regardless of push; non-security activity emails can be turned off by members.
- **BR-NOTIF-05** Push payloads never contain exact location or message text from others; they contain a title, short generic body and a deep link [D-12].
- **BR-NOTIF-06** Social notifications are grouped (e.g. "Amina and 3 others liked your Moment"). Likes do not push by default.

## Messaging
- **BR-MSG-01** One group conversation per activity, created on first acceptance. Members = host + `ACCEPTED`. No direct messages in the first release [D-07].
- **BR-MSG-02** Text only, 1–2000 characters. Links are not auto-previewed.
- **BR-MSG-03** Newly accepted members see earlier messages. Those who leave or are removed lose all access.
- **BR-MSG-04** After completion: writable for 7 days, then read-only; messages deleted 90 days after `endAt`. After cancellation: writable 48 h, then read-only; deleted after 30 days. Messages under an open report are retained until it closes.
- **BR-MSG-05** Senders may delete their own message (shown as "Message deleted").
- **BR-MSG-06** Users who blocked each other and share a third party's activity do not see each other's messages.

## Safety and moderation
- **BR-SAFE-01** Blocking is private and mutual in effect: no profile, post, comment, tag, mention, follow or notification visibility between the two; neither sees the other's hosted activities or can request to join them; existing follows and pending requests are removed or expired.
- **BR-SAFE-02** If a host blocks a participant, that participant is removed. If a participant blocks the host, they leave. The block itself is never announced.
- **BR-SAFE-03** Reports: target type, reason code (`CHILD_SAFETY`, `THREAT_OR_VIOLENCE`, `HARASSMENT`, `HATE`, `SEXUAL_CONTENT`, `SCAM_OR_COMMERCIAL`, `ILLEGAL_ACTIVITY`, `IMPERSONATION`, `UNDERAGE`, `APPEARS_WITHOUT_CONSENT`, `OTHER`), optional detail ≤1000. One open report per reporter per target. Reporter identity is never shown to the reported user.
- **BR-SAFE-04** "I appear in this and want it removed" (`APPEARS_WITHOUT_CONSENT`) from a participant of the linked activity, or any `CHILD_SAFETY` reason from any verified user, hides the content immediately pending review. Misuse can be sanctioned.
- **BR-SAFE-05** Moderator actions: dismiss, hide/remove content, remove activity, warn, suspend (time-boxed), ban. Every action records actor, reason and time and notifies the affected user (except where doing so would endanger someone).
- **BR-SAFE-06** Suspended users can log in only to see the notice and to export/delete data. Their upcoming hosted activities are cancelled.
- **BR-SAFE-07** Review targets [D-10]: child safety and threats within 4 hours; others within 24 hours.
- **BR-SAFE-08** Automated screening: text and images are screened before they are visible to others; video before publication. Flagged = held for review. A member's first 3 videos are held for human review [D-09]. If the screening service is unavailable, media stays unpublished (fail closed); text is accepted and queued for rescreening.
- **BR-SAFE-09** Screening covers every user-supplied surface other people see: display name, username, bio, activity text, category names, messages, captions, comments, avatars, activity covers, post images and video frames.
- **BR-SAFE-10** Before public launch, every image and video also passes a child-safety detection step with a written reporting procedure [D-17]. A match is never published, is preserved as the procedure requires, and is escalated at once. If the step is unavailable, media stays unpublished. In production, uploads cannot be enabled without it.
- **BR-SAFE-11** A user may appeal a moderation action by replying to the notice email; a decision is recorded against the case [D-26].

## Moments
- **BR-MOM-01** A post must link to an activity where the author is the host or a participant whose status was `ACCEPTED` at the time of posting, the activity has started and is not cancelled or removed [D-11]. One-time users cannot post.
- **BR-MOM-02** A post is either `PHOTO` (1–10 images) or `VIDEO` (exactly one, 3–60 s). Caption ≤1000.
- **BR-MOM-03** Visibility: `PUBLIC`, `FOLLOWERS`, `PARTICIPANTS`, `PRIVATE`. Default `PARTICIPANTS` [D-08].
- **BR-MOM-04** Until `endAt + 2 h`, a post is visible at most to participants, whatever was chosen (prevents revealing where people are now). The chosen visibility applies automatically afterwards.
- **BR-MOM-05** Before choosing `PUBLIC` or `FOLLOWERS` the author confirms the people shown agreed to be shared. The confirmation time is stored.
- **BR-MOM-06** The host can cap an activity's memory at `PARTICIPANTS`. Lowering the cap immediately reduces existing posts' effective visibility; raising it does not raise a post above what its author chose.
- **BR-MOM-07** Posts display activity title, category, area label and date only. Exact location, address, instructions and participant list are never included.
- **BR-MOM-08** Effective visibility = the most restrictive of: author's choice, host cap, time rule, moderation state, cancellation (BR-MOM-16), block relationships. The linked activity card is shown to non-participants only if the activity is not removed.
- **BR-MOM-09** `PARTICIPANTS` means the current host and `ACCEPTED` participants of the linked activity. `REMOVED` users lose access; their own posts become `PRIVATE`.
- **BR-MOM-10** Sharing: only effectively `PUBLIC` posts get a share link. A link never grants access.
- **BR-MOM-11** Likes: one per (user, post). Comments: ≤500 characters, one level of replies; author can delete own; post owner can delete any on their post or turn comments off.
- **BR-MOM-12** Follows: members only, unique pair, no self-follow. Profiles default to approving followers [D-13]. Follower and following counts and lists are visible to the owner only.
- **BR-MOM-13** Tags: only co-participants of the linked activity can be tagged; a tag is invisible until the tagged person approves; they may remove it later. Users can set tags to off.
- **BR-MOM-14** Mentions (`@username` in captions and comments) notify and link only if the mentioned user allows it (`EVERYONE`, `FOLLOWING` = people they follow, `NOBODY`) and can already see the content. A mention never grants access.
- **BR-MOM-15** Authors own their posts and may change visibility, edit captions or delete at any time. Hosts do not own others' posts; they may only remove a post from the memory view (it stays on the author's profile) or report it.
- **BR-MOM-16** If a host cancels an activity after it has started and posts already exist, those posts are capped at `PARTICIPANTS` (the host and people who were `ACCEPTED` at cancellation), and no new contributions are accepted.

## Memories
- **BR-MEM-01** Each activity has at most one memory: the collection of posts linked to it and included in the memory. It is created on first contribution.
- **BR-MEM-02** Contributions are open from `startAt` until 30 days after `endAt` [D-14]; the host may close them earlier.
- **BR-MEM-03** Max 20 posts per user per activity; max 300 per activity.
- **BR-MEM-04** A viewer sees only the contributions whose effective visibility includes them. A memory with none visible to the viewer returns "not found".
- **BR-MEM-05** Leaving MakeVillage or the activity never transfers ownership. Deleting a post removes it from the memory.

## Media
- **BR-MEDIA-01** Photos: JPEG, PNG, WebP; ≤10 MB; ≤40 megapixels. Type is verified from file content.
- **BR-MEDIA-02** Videos: MP4, MOV, WebM; ≤200 MB; 3–60 s.
- **BR-MEDIA-03** All metadata (including GPS) is removed from delivered renditions; originals are deleted after successful processing.
- **BR-MEDIA-04** Daily limits per member: 40 photos, 10 videos.
- **BR-MEDIA-05** Uploads not attached to content within 24 h are deleted.
- **BR-MEDIA-06** Deleting content makes it inaccessible immediately and purges files within 7 days, unless held for a legal or safety case.

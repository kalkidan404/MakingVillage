# Feature Specifications

Rules are not repeated here; each feature lists the rules that govern it. Screen design is in `UI_UX_REQUIREMENTS.md`.

## F1 Accounts (BR-AUTH)
Registration, one-time participation, email-code verification, login/logout, silent refresh, session list and revoke, password reset and change, upgrade, export, deletion. Auth appears as a sheet over the current page so intent is never lost.

## F2 Profiles and preferences (BR-PROF, BR-MOM-12)
Own profile editing (avatar, name, username, bio ≤280, gender and its visibility). Public profile: avatar, name, bio, gender if shared, member since, completed-activity count, visible Moments, visible memories, upcoming hosted public activities. **Participation history of other people is not listed** [REC]; only activities they hosted or posted about with visible content. Preferences: saved area, radius, categories, theme (System/Dark/Light), notification and privacy settings.

## F3 Activity creation and management (BR-ACT, BR-LOC)
Stepper on mobile, two-column form with live preview on desktop. Manage screen: counts, requests, participants, pause requests, edit, cancel.
Predefined categories seeded: Football, Basketball, Drinks, Coffee, Food, Concerts, Movies, Hiking, Running, Study, Shopping, Gaming, Walking, Exploring, Other.

## F4 Discovery (BR-LOC)
Inputs: centre (device or chosen), radius, category (multi), date range, time of day (morning 05–12, afternoon 12–17, evening 17–22, night 22–05, in the activity's time zone), "has spots" (default on), free-text search, optional "open to me" gender-preference filter chosen by the searcher (never inferred). Sort: soonest (default), nearest, newest. Views: list and map (clusters, approximate circles not pins). Quick rail "Happening soon". Without a location, show soonest activities with a prompt to set one.

## F5 Joining and participants (BR-JOIN)
Button reflects state: Ask to join / Requested · Withdraw / You're in · Leave / Full / Closed / Not available. Host sees pending count badges.

## F6 Notifications (BR-NOTIF)
| Type | Recipient | In-app | Push default | Email |
|---|---|---|---|---|
| join_requested | host | yes | on | no |
| join_accepted | applicant | yes | on | yes |
| join_rejected | applicant | yes | on | no |
| participant_left / withdrawn | host | yes | on / off | no |
| participant_removed | participant | yes | on | yes |
| activity_updated (material) | accepted + pending | yes | on | accepted |
| activity_cancelled | accepted + pending | yes | on | yes |
| activity_reminder (2 h before) | host + accepted | yes | on | no |
| activity_nearby | opted-in member | yes | on once opted in | no |
| message | chat members | badge on chat | on, collapsed per activity, mutable | no |
| follow_request / new_follower | member | yes | off | no |
| post_liked | author | grouped | off | no |
| post_commented / reply / mention | target | yes | off | no |
| tag_request | tagged | yes | off | no |
| memory_added | participants | grouped, once per day per activity | off | no |
| media_ready / media_failed / content_held | author | yes | off | no |
| moderation_notice | user | yes | – | yes |

## F7 Activity chat (BR-MSG)
Real-time, ordered by server sequence, unread counts, mute per conversation, delete own, report message, system lines for joins and material changes.

## F8 Safety and moderation (BR-SAFE)
Report and block everywhere user content appears; safety tips on first acceptance (meet in public, tell someone, leave if uncomfortable); an always-visible note that MakeVillage does not verify identity beyond email. Moderator console at `/admin`: queue, case view, actions, category approvals, audit log.

## F9 Moments publishing (BR-MOM, BR-MEDIA)
Composer with reorder for photos, cover frame chosen automatically for video, caption, activity, tags, visibility, comments on/off. No filters or editing tools [FUTURE].

## F10 Moments discovery and video feed (BR-MOM-08)
Ordering [REC]: reverse chronological by publish time with keyset pagination; a simple rule prevents more than 2 consecutive posts from one author in "For everyone". No engagement-optimised ranking. "Near my area" filters by the linked activity's public point.
Player: tap to pause; mute toggle (starts muted until the user unmutes, then remembered); progress bar with seek; autoplay only the visible item; no autoplay when reduced-motion or data-saver is set; preload next item only; like, comment, share, report; creator and activity chip; loading, buffering, processing, unavailable and error-with-retry states.

## F11 Collaborative memories (BR-MEM)
Memory page: activity header (no exact location), contributor avatars (only authors of visible posts), mosaic grouped by contributor or time, "Add yours" for eligible users, host controls.

## F12 Social graph (BR-MOM-11..14)
Follow, requests, remove follower, likes, comments, tags, mentions. No public counts on profiles; posts show like and comment counts.

## F13 PWA
Manifest, icons, service worker for push and app-shell caching only. API responses and private media are never cached by the service worker.

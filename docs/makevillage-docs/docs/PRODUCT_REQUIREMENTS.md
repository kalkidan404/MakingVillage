# Product Requirements

All FR items are **[CONFIRMED]** from the brief unless marked otherwise. Behaviour detail is in `BUSINESS_RULES.md` and `FEATURE_SPECIFICATIONS.md`.

## Authentication and accounts
- **FR-AUTH-01** Guests browse activities without an account.
- **FR-AUTH-02** Register a persistent account with verified email.
- **FR-AUTH-03** Log in, log out, keep sessions securely.
- **FR-AUTH-04** Recover an account (password reset).
- **FR-AUTH-05** One-time participation with minimum verification and no ongoing subscription.
- **FR-AUTH-06** Only adults (18+) may hold any account.
- **FR-AUTH-07** [REC] Upgrade a one-time account to persistent; delete or export an account.

## Profiles and preferences
- **FR-PROF-01** Profile with image, name, bio and optional gender.
- **FR-PROF-02** Activity history and "My Activities".
- **FR-PROF-03** Discovery preferences: location, radius, categories.
- **FR-PROF-04** Notification settings including social notification settings.
- **FR-PROF-05** Privacy settings.

## Activities
- **FR-ACT-01** Create with title, description, category, date/time, approximate public location, exact private location, current participant count, additional spots, optional host gender, optional preferred participant gender (Men, Women, Everyone), optional requirements, optional image, status.
- **FR-ACT-02** Predefined and user-created categories; unanticipated activity types.
- **FR-ACT-03** Planned and spontaneous activities.
- **FR-ACT-04** Edit and cancel; manage capacity.
- **FR-ACT-05** Creation is simple on mobile.
- **FR-ACT-06** Gender fields are optional, privacy-respecting and inclusive.

## Discovery and location
- **FR-DISC-01** Browse and search activities.
- **FR-DISC-02** Filter by category, distance, date and time.
- **FR-DISC-03** Show spots needed, approximate location and details.
- **FR-DISC-04** Use device location with permission, or choose manually; configurable radius.
- **FR-DISC-05** Public discovery exposes approximate locations only; exact location only to accepted participants (and the host).
- **FR-DISC-06** No continuous background tracking.

## Joining and participation
- **FR-JOIN-01** Request to join; see request status; withdraw.
- **FR-JOIN-02** Host views requests and applicant profiles; accepts or rejects.
- **FR-JOIN-03** Host removes participants; participants leave.
- **FR-JOIN-04** Backend enforces capacity without race-condition overbooking.
- **FR-JOIN-05** Defined states and transitions.

## Notifications
- **FR-NOTIF-01** In-app notification centre.
- **FR-NOTIF-02** Opt-in nearby activity notifications by category and radius.
- **FR-NOTIF-03** Request, accept/reject, cancellation and update notifications.
- **FR-NOTIF-04** Social notifications: likes, comments, follows, activity-related Moments.
- **FR-NOTIF-05** Web Push with explicit browser permission.
- **FR-NOTIF-06** One-time participation never auto-subscribes.

## Communication
- **FR-MSG-01** Accepted participants coordinate in an activity conversation.
- **FR-MSG-02** Only authorised users access private coordination information.
- **FR-MSG-03** Defined conversation lifecycle after end or cancellation.

## Safety and moderation
- **FR-SAFE-01** Block users.
- **FR-SAFE-02** Report users, activities, messages, posts and comments.
- **FR-SAFE-03** Basic account verification and request approval.
- **FR-SAFE-04** Rate limiting and abuse prevention.
- **FR-SAFE-05** Content moderation with a staff workflow.

## Moments
- **FR-MOM-01** Upload photos and short videos with captions.
- **FR-MOM-02** Associate posts with activities; initial experience is activity-centred.
- **FR-MOM-03** Like, comment, share.
- **FR-MOM-04** Creator profiles, follow and unfollow, followers/following.
- **FR-MOM-05** Immersive vertical video feed with autoplay where appropriate, playback controls, actions, creator and activity information, reporting, loading and error states.
- **FR-MOM-06** Moments discovery separate from, and connected to, activity discovery.
- **FR-MOM-07** Collaborative activity memories with defined permissions, ownership and visibility.
- **FR-MOM-08** Social profiles showing Moments, memories and relevant history without follower-count emphasis.
- **FR-MOM-09** Visibility controls (public, followers, participants, private).
- **FR-MOM-10** Control over tags and mentions; participation is not consent to appear publicly.
- **FR-MOM-11** Control over own contributions, including deletion.
- **FR-MOM-12** No exact location exposure via posts or media metadata.
- **FR-MOM-13** Architecture allows broader posting later.

## Media
- **FR-MEDIA-01** Secure photo upload, compression and variants.
- **FR-MEDIA-02** Video upload, transcoding, thumbnails and adaptive playback.
- **FR-MEDIA-03** Access-controlled delivery and deletion.
- **FR-MEDIA-04** Storage cost and scalability controls.

## Experience
- **FR-UI-01** Destinations Discover, Create, Moments, My Activities, Profile; Messages and Notifications reachable.
- **FR-UI-02** Desktop, tablet and mobile layouts.
- **FR-UI-03** Loading, empty, error, success, hover, focus and disabled states.
- **FR-UI-04** Approved "Twilight, Neon & Human Connection" identity in dark and light themes; Fraunces and Plus Jakarta Sans.

## Non-functional
- **NFR-01 Security:** all authorisation enforced server-side (details in `AUTHENTICATION_AND_SECURITY.md`).
- **NFR-02 Privacy:** data minimisation, retention limits, consent for location and push.
- **NFR-03 Accessibility:** WCAG 2.2 AA.
- **NFR-04 Performance** [REC]: p95 API read < 400 ms and write < 800 ms at 50 requests/s in the app's region; discovery query < 100 ms with 50,000 future activities; LCP < 2.5 s on a mid-range phone over fast 4G; first video frame < 2 s.
- **NFR-05 Reliability** [REC]: 99.5% monthly availability; daily database backups; restore tested before launch.
- **NFR-06 Maintainability:** modular monolith, shared validation schemas, automated tests in CI.
- **NFR-07 Observability:** structured logs, error tracking, job and media-pipeline monitoring.
- **NFR-08 Browser support** [REC]: last two versions of Chrome, Edge, Firefox, Safari; iOS/iPadOS 16.4+.

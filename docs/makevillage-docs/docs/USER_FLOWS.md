# User Flows

Endpoint IDs refer to `API_SPECIFICATION.md`.

## UF-01 Guest browsing
1. Opens `/`. Sees Discover with a location prompt: "Use my location" or "Choose a place". Nothing is requested from the browser until tapped. (EP-LOC-01)
2. Browses, searches and filters. (EP-DISC-01, EP-ACT-07)
3. Opens an activity: approximate area, host card, spots left. (EP-ACT-03)
4. Tapping "Ask to join" opens the auth sheet: *Create account* or *Just this once*. After verification the user returns to the same activity with the request form open.
- Denied location → manual picker; no repeated prompting. Empty results → widen radius, change dates, or create.

## UF-02 Member registration, login, recovery
1. Register: email, password, display name, username, date of birth, accept terms, challenge widget. (EP-AUTH-16 first for the CSRF token, then EP-AUTH-01)
2. Enter emailed code. (EP-AUTH-03) Optional onboarding, each skippable: area, interests, nearby alerts.
3. Login (EP-AUTH-04; staff also enter an emailed code), silent refresh (EP-AUTH-06), logout (EP-AUTH-05).
4. Forgot password: request (EP-AUTH-07), emailed link, set new password (EP-AUTH-08); all other sessions end. Signed in, a member changes it in Settings (EP-AUTH-17).
- Errors: wrong code, expired code (resend), under 18 (clear refusal), generic response for unknown email.

## UF-03 One-time participation
1. From an activity, choose "Just this once": email, display name, date of birth, plain statement of what is and is not kept. (EP-AUTH-02, EP-AUTH-03)
2. Send request. (EP-JOIN-01) Status visible in My Activities; essential emails link back (sign in again with an emailed code, EP-AUTH-09). To delete early they request a re-authentication code (EP-AUTH-18, then EP-AUTH-14).
   If the email already belongs to a member, no code is sent; the email tells them to log in instead.
3. If accepted: exact location (EP-ACT-06) and chat (EP-MSG-02).
4. After the activity: offered "Keep your account to share memories" (EP-AUTH-10). Ignoring it leads to anonymisation. No push prompt, no nearby alerts at any point.

## UF-04 Create an activity (host)
Mobile steps, one decision per screen: **What** (title, category or new category, description) → **When** (Now/Today/Pick, end, time zone) → **Where** (place the exact pin; confirm public area label; preview of what strangers see) → **Who** (people already going, spots needed, optional gender fields, requirements, late joining) → **Photo** (optional) → **Review and publish**. (EP-CAT-01, EP-LOC-02, EP-MEDIA-01, EP-ACT-01)
- Draft is kept locally. Validation errors return the user to the failing step with the field focused.

## UF-05 Discover and request to join
Activity detail → "Ask to join" → optional note → pending state with "Withdraw". (EP-JOIN-01, EP-JOIN-02) Errors: full, closed, cancelled, blocked (shown as unavailable), limit reached.

## UF-06 Host manages requests
Notification → Manage screen → applicant card (EP-JOIN-03) → Accept (EP-JOIN-04) or Reject (EP-JOIN-05). If the last spot was taken elsewhere, show "This activity is now full" and refresh. Remove participant with confirmation (EP-JOIN-06).

## UF-07 Participant after acceptance
Notification → detail now shows exact pin, address, instructions and "Open in maps" → chat → may leave (EP-JOIN-07) with confirmation.

## UF-08 Edit and cancel
Host edits (EP-ACT-04); material changes show a warning listing who will be notified. Cancel (EP-ACT-05) requires confirmation; everyone affected is told; location hidden.

## UF-09 My Activities
Tabs: **Upcoming** (hosting and going), **Requests** (pending, rejected, expired), **Past**. (EP-JOIN-08) A host opens the manage view (EP-ACT-02); host and accepted users see who is going (EP-JOIN-09).

## UF-10 Notifications and Web Push
Enable from Settings or a contextual card (never on first load) → explain → browser prompt → subscribe (EP-NOTIF-05). iOS not installed: show "Add to Home Screen" steps first. Denied: explain how to re-enable in the browser; do not re-prompt. Configure categories, radius, social alerts (EP-PROF-06, EP-PROF-07). Disable on this device (EP-NOTIF-06). The public key comes from EP-NOTIF-03.
- Notification centre: list, open, mark read (EP-NOTIF-01, EP-NOTIF-02).

## UF-11 Activity chat
Open from detail, My Activities or Messages (EP-MSG-01..03), mark read (EP-MSG-04), delete own message (EP-MSG-05), mute (EP-NOTIF-04). Offline sends show "Not sent – retry". Read-only banner after the window closes.

## UF-12 Block and report
Overflow menu on profile, activity, message, post, comment → Report (EP-SAFE-01) and/or Block (EP-SAFE-02). Blocking explains consequences, including leaving or removal. Manage blocks in Settings (EP-SAFE-03, EP-SAFE-04).

## UF-13 Publish a Moment
After an activity, a card "Add your memories" → select media → upload with progress (EP-MEDIA-01..03; remove before publishing EP-MEDIA-04; the video provider reports processing via EP-MEDIA-05) → caption, activity (preselected), tags, visibility (default participants) → consent confirmation if wider → publish (EP-MOM-01) → states: Processing → Published, or Held for review, or Failed with retry. The author can view, edit or delete later (EP-MOM-02..04) and add a tag (EP-MOM-15).

## UF-14 Browse Moments (viewer, with or without participating)
Moments tab → **Watch** (vertical video) or **Gallery** (photos and videos), scope *For everyone* / *Following*, optional "near my area". (EP-MOM-05, EP-MOM-06) Activity chip on a post → activity (if upcoming) or memory; "Do something like this" prefills Create with category. Guests are prompted to sign up only when they like, comment or follow.

## UF-15 Social actions
Like (EP-MOM-08/09), comment (EP-MOM-10..12), share public post (Web Share / copy), follow (EP-SOC-01), approve follow requests (EP-SOC-03/04), unfollow (EP-SOC-02), view own connections and remove a follower (EP-SOC-05, EP-SOC-06), review tags (EP-MOM-13, EP-MOM-14). Shared links open through EP-SYS-02 or EP-SYS-03. Expired video links refresh through EP-MOM-07.

## UF-16 Collaborative memory
Participant opens activity memory (EP-MEM-01) → "Add yours" → same publish flow. Host may cap visibility, close contributions or detach a post (EP-MEM-02, EP-MEM-03). "I'm in this, remove it" → hidden pending review.

## UF-17 Privacy and account
Settings → visibility defaults, follower approval, tags, mentions, gender visibility, saved area, sessions, data export, delete account (EP-PROF-05..07, EP-AUTH-11..15). Profile editing uses EP-PROF-01 and EP-PROF-02; other people's profiles EP-PROF-03 and EP-PROF-04.

## UF-18 Moderation (staff)
Queue (EP-ADM-01) → case with context (EP-ADM-02) → action with reason (EP-ADM-03); category approvals (EP-ADM-04); audit (EP-ADM-05).

## UF-19 Operations
Uptime monitoring and deploy checks call EP-SYS-01.

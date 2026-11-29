# UI/UX Requirements: Warm Porcelain & Warm Espresso (Figma Source of Truth)

The approved Figma Make prototypes are the visual source of truth for MakeVillage:
- **Light mode ("Warm porcelain")**: `https://big-shred-45469638.figma.site/`
- **Dark mode ("Warm espresso")**: `https://ease-swim-28924625.figma.site/`

## 1. Approved Colour Tokens

| Token | CSS Variable | Light (`Warm porcelain`) | Dark (`Warm espresso`) | Semantic Role |
|---|---|---|---|---|
| Background | `--mv-bg` | `#F8F5F0` | `#211D1B` | Primary page background |
| Secondary Surface | `--mv-bg-2` | `#EFE8DF` | `#302824` | Tinted band, privacy callout, avatar fallback |
| Card / Elevated | `--mv-card` | `#FFFDF9` | `#302824` | Cards, booking panel, search bar, modals, inputs |
| Rose / Soft Highlight | `--mv-rose` | `#E8D3CE` | `#3A302C` | Spontaneous strip, create intro panel, badge bg |
| Terracotta Accent | `--mv-terra` | `#B97868` | `#C18E86` | Eyebrows, italic hero emphasis, active underline, primary dark-mode CTA |
| Plum Accent | `--mv-plum` | `#826B75` | `#A78D9A` | Closing CTA banner, hosting eyebrow, secondary avatar |
| Olive Accent | `--mv-olive` | `#92947A` | `#A4A58A` | Availability badges, privacy/success indicators |
| Primary Text / Ink | `--mv-ink` | `#38302D` | `#F5EEE6` | Headings, primary text, light-mode primary pill button fill |
| Secondary Text | `--mv-body` | `#766E68` | `#CFC2B6` | Body copy, metadata, inactive nav links |
| Border | `--mv-border` | `#DED6CE` | `#493D38` | 1px hairlines, card/input borders, dividers |
| Danger | `--mv-danger` | `#B3261E` | `#FF8A8A` | Destructive actions and validation errors |

## 2. Typography
- **Display / Serif:** `Cormorant Garamond` (500, 600, italic 500) & `Fraunces` fallback, optical sizing on. Used for hero headlines, section titles, card titles, and date blocks.
- **Body / UI:** `Plus Jakarta Sans` (400, 500, 600, 700). Used for body copy, navigation, buttons, forms, eyebrows, and metadata.
- **Eyebrows:** `11px` uppercase, `letter-spacing: 0.13em`, weight `700`, color `--mv-terra`.

## 3. Form, Depth & Signature Elements
- **Hero Arch Photo:** Signature asymmetric arch (`border-radius: 180px 0 0` on desktop, `100px 0 0` on mobile) with glassmorphic floating preview card.
- **Buttons:** Pill-shaped (`999px` radius) in light mode (`--mv-ink` fill with `--mv-bg` text, or `--mv-terra` fill), soft rounded (`8px`–`12px` or pill) in dark mode.
- **Cards:** Clean editorial cards with cover photography (or category-specific gradient + icon fallback), category pill, date/time/area eyebrow, title, host name, and spots left.
- **Motion:** 150–240 ms transitions; honour `prefers-reduced-motion`.

## 4. Navigation (Corrected V1 Scope)
Excluded items (`Moments`, `Messages`, `Admin`) are removed from navigation.
- **Desktop:** Sticky `82px` blurred top bar:
  - Left: `MAKEVILLAGE` wordmark
  - Center: `Discover`, `My activities` (with active indicator)
  - Right: `Notifications` bell (with unread badge), `+ Create` CTA pill, Profile avatar / `Sign in` button (for guests)
- **Mobile (`< 768px`):**
  - Top bar with `MAKEVILLAGE` wordmark, Notifications bell, Theme toggle, and Profile/Sign in.
  - Fixed bottom tab bar: `Home`, `Discover`, raised `+ Create`, `My activities`, `Profile`.

## 5. Screens (V1 Scope)
1. **Home (`/`)**: Split hero with arch photo & overlapping search bar, "Around you" staggered grid, Category explorer, "How it works" 3-step section, Closing CTA, Footer.
2. **Discover (`/discover`)**: Location selector, search bar, filter pills (`For you`, `Today`, `This week`, `Nearby`, `More filters`), "Happening soon" spontaneous strip (`--mv-rose`), asymmetric activity grid + optional map/list view.
3. **Activity Detail (`/activities/:id`)**: Hero photo, category + time, title, host card, description, "Who's coming" avatars, sticky Booking Card (`spots left`, date/time, approximate area, group size, privacy banner, state-aware `Request to join` / `Pending · Withdraw` / `You're in · Leave` / `Manage activity` button). After acceptance or for host: clearly marked **Exact Meeting Point** card.
4. **Request-to-Join Modal**: Optional note to host, 18+ & guidelines confirmation, submit.
5. **Create / Edit Activity (`/create`, `/activities/:id/edit`)**: 3-step split-screen wizard (`01 · The idea`, `02 · The details`, `03 · The vibe`) with `--mv-rose` left progress panel, underlined inputs, private exact-location field, live summary preview, and success screen.
6. **My Activities (`/my-activities`)**: Tabs (`Upcoming`, `Hosting`, `Pending`, `Past`), horizontal bordered cards with serif date block, status eyebrow, exact location indicator, and `Review requests` / `Manage` button.
7. **Host Manage Activity (`/activities/:id/manage`)**: Capacity meter, pause/resume toggle, edit & cancel actions, Pending Requests list (with applicant profile, note, Accept/Reject), Approved Participants list (with Remove).
8. **Profile & Settings (`/profile`)**: Arched avatar/portrait, bio, interests/preferences, theme switcher (`Warm porcelain` Light / `Warm espresso` Dark / System), discovery area & radius settings, notification preferences, edit profile, password change, logout.
9. **Notifications Panel / Modal**: Grouped notifications (`Today`, `Earlier`), unread indicator, mark as read, click-through to activity.
10. **Auth Modal / Page (`/auth`)**: Register, Login, Email Verification code entry, Password Reset.

## 6. States & Accessibility
Every data view implements Loading (skeletons), Empty (helpful message + CTA), Error (message + retry), and Success (inline update + toast). Full keyboard navigation, visible focus rings, `>= 44px` touch targets, and WCAG AA contrast.

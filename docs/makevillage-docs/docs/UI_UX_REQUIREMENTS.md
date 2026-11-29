# UI/UX Requirements: Twilight, Neon & Human Connection

**Feeling:** energetic, social, spontaneous, atmospheric, photographic, human. Visually unrelated to Treehouse. Brown, cream, golden-amber and terracotta foundations are not used.

## 1. Approved colour tokens
| Token | CSS variable | Dark | Light |
|---|---|---|---|
| Background | `--mv-bg` | #101820 | #F5F7F8 |
| Surface | `--mv-surface` | #192630 | #FFFFFF |
| Elevated surface | `--mv-elevated` | #243541 | #EAF0F3 |
| Primary text | `--mv-text` | #F4F3EF | #172630 |
| Secondary text | `--mv-text-2` | #B5C2C9 | #52636D |
| Primary accent (coral) | `--mv-coral` | #FF7058 | #EF654F |
| Secondary accent (orange) | `--mv-orange` | #FF9B50 | #E98B45 |
| Highlight (blue) | `--mv-blue` | #55B8E8 | #368DBD |
| Organic accent (mint) | `--mv-mint` | #83C9A5 | #438B70 |
| Border | `--mv-border` | #354752 | #D8E1E6 |

### Accessibility additions (derived, needed because of measured contrast) [D-20]
| Variable | Dark | Light | Use |
|---|---|---|---|
| `--mv-on-accent` | #101820 | #101820 | text and icons on coral or orange fills |
| `--mv-coral-ink` | #FF7058 | #B23C2A | coral-coloured text, links |
| `--mv-orange-ink` | #FF9B50 | #A3561C | orange text |
| `--mv-blue-ink` | #55B8E8 | #24688F | blue text, focus ring |
| `--mv-mint-ink` | #83C9A5 | #2F6A54 | success text |
| `--mv-control-border` | #748894 | #6E828F | input and control outlines |
| `--mv-danger` | #FF8A8A | #B3261E | destructive and errors, always with icon and text |

Why: **white on coral fails** (2.72:1 dark, 3.16:1 light), so buttons use dark text (6.57:1 and 5.66:1). Light-theme accents used as text on the light background measure only 2.4–3.8:1, so text uses the ink variants. The approved border is decorative only (about 1.3–1.9:1) and cannot outline a form control.

**Usage:** coral = the one primary action in a view; orange = secondary emphasis and "happening soon"; blue = links, selection, information, focus; mint = accepted, success. Not all accents on one component.

## 2. Typography
**Fraunces** (headings, 500–700, optical sizing on) and **Plus Jakarta Sans** (body and UI, 400–700). Self-hosted, `font-display: swap`. Scale (rem): 0.75, 0.875, 1, 1.125, 1.375, 1.75, 2.25, 3 (hero only, fluid). Body ≥1rem on mobile. Fraunces is not used for buttons, labels, chat or long text.

## 3. Form, depth and motion
Spacing base 4 px. Radius: 6 (controls), 12 (surfaces), full (chips, avatars); photographs often bleed to edges rather than sit in rounded boxes. Depth by surface steps; shadows subtle. Atmosphere: at most one soft coral-and-blue radial glow per view, behind content, dark theme only, never behind text that needs contrast. Gradient scrim under text on photos. Motion 120–240 ms; honour `prefers-reduced-motion`.

## 4. Photography
Real people doing things, natural light, varied ages (adults), bodies and backgrounds. Activities without images get a category-specific illustrated gradient with a large icon, not a grey box. Use only licensed or own imagery; seed imagery must be clearly demo content outside production.

## 5. Navigation and breakpoints
| | Mobile <768 | Tablet 768–1199 | Desktop ≥1200 |
|---|---|---|---|
| Primary | Bottom bar: Discover, Moments, **Create** (raised centre), My Activities, Profile | Icon rail left | Labelled left rail with Create button |
| Messages, Notifications | Top-bar icons with badges | Rail items | Rail items; open as side panel |
| Discover | Single column, list/map toggle, filter sheet | Two columns, filter drawer | Filters bar, asymmetric feed beside sticky map |
| Detail | Hero photo, content, sticky action bar | Two columns | Photo and content left, action panel right |
| Video | Full screen | Centred 9:16 with side actions | Centred 9:16, comments in right panel, arrow keys |
Guests see Discover and Moments; other destinations open the auth sheet.

## 6. Screens
- **Landing (guest `/`):** no marketing wall. Short hero ("Find your people. Make something happen.") over photography, location chooser, then live activities.
- **Discover:** "Happening soon" rail; activity cards vary in size (one featured, then mixed). Card: photo, time as the strongest element, title, area and rounded distance, spots left ("2 spots left" with avatar dots for filled places), category chip.
- **Activity detail:** hero, time, area circle map, host card, spots, requirements, gender preference in neutral wording, state-aware action, report menu. After acceptance a clearly marked "Meeting point" block appears.
- **Create:** stepper (UF-04) with live card preview and "What strangers will see" map.
- **Join / host management:** request sheet; host list with accept and reject, capacity meter, participants, pause, edit, cancel (confirm dialogs name consequences).
- **My Activities:** segmented Upcoming / Requests / Past with status chips (icon + text).
- **Profile:** large avatar and name, then "Things I've done" mosaic (Moments and memories) before any details. No follower numbers on others' profiles.
- **Moments home:** Watch / Gallery switch; Gallery is an edge-to-edge mosaic. Always dark treatment for immersive viewing, even in light theme.
- **Vertical video:** full-bleed media; right-side actions; bottom: creator, caption (expandable), activity chip; progress bar; visible mute. Respect safe areas. Do not copy other platforms' icons or layout exactly: the activity chip is the visual signature.
- **Photo post:** swipeable carousel with position indicator and alt text.
- **Comments:** bottom sheet (mobile) or panel (desktop), replies one level.
- **Memory:** header with date and area, contributor row, mosaic, "Add yours", host controls.
- **Notifications:** grouped Today / Earlier, unread marker, actions inline for follow and tag requests.
- **Messages:** list then thread; header links to activity and meeting point; read-only banner.
- **Settings:** Account, Notifications, Location, Privacy, Blocked, Sessions, Appearance, Data.
- **Safety:** report sheet (reason list, detail, confirmation of what happens next); block confirmation; safety tips.
- **Auth:** sheet with Create account, Just this once, Log in; code entry with paste support; clear 18+ statement.
- **Admin:** plain, dense, desktop-first; same tokens.

## 7. States (every data view must implement)
| State | Requirement |
|---|---|
| Loading | skeletons matching layout; spinner only inside buttons |
| Empty | a sentence and one useful action (e.g. "Nothing within 5 km tonight. Widen to 15 km or start something.") |
| Error | what happened, retry, keeps typed input; offline banner |
| Success | inline state change plus brief toast with undo where safe |
| Hover | pointer devices only; subtle lift or scrim change; never the sole way to reveal an action |
| Focus | 2 px `--mv-blue-ink` outline with offset, always visible for keyboard |
| Disabled | reduced emphasis **and** a visible or described reason |
| Processing (media) | progress, "you can leave this page", held-for-review explanation |

## 8. Accessibility (WCAG 2.2 AA)
Semantic landmarks and headings; full keyboard operation; focus trap and return for sheets and dialogs; targets ≥44 px; status never by colour alone; live regions for chat and toasts; map has an equivalent list; alt text field for photos (optional, prompted); video controls labelled, captions field is text-only for now (auto-captions [FUTURE], note this accessibility limit); pause available; 200% zoom without loss.

## 9. Theming
Tokens as CSS variables on `:root`, switched by `data-theme`; default follows system; choice stored locally and in settings; no flash on load (inline head script allowed by CSP hash). Tailwind theme maps to variables only; raw hex values in components fail lint.

## 10. Per-screen layouts and states
Section 7 defines how each state behaves; this table says what each screen shows. Mobile and desktop layouts are in sections 5 and 6.

| Screen | Tablet (768–1199) | Loading | Empty | Error | Success |
|---|---|---|---|---|---|
| Landing / Discover | rail; 2-column cards; filter drawer | card skeletons, hero first | "Nothing within {r} km": widen radius or Create | retry; keep filters; manual place if location fails | new results fade in |
| Map view | map above, list below | map placeholder, list skeleton | "No activities in this area" | "Map unavailable": list still works | selected circle highlights card |
| Activity detail | 2 columns; action panel sticky | hero and text skeleton | not applicable | "This activity isn't available" with link to Discover | button changes state in place |
| Create / edit | one step per screen beside live preview | button spinner on publish | new draft | return to failing step, focus field, keep input | open the published activity with share action |
| Request to join | centred dialog | button spinner | not applicable | full / closed / limit explained in the sheet | "Requested" with Withdraw |
| Host management | requests and participants side by side | row skeletons | "No requests yet" with share action | row-level retry; refresh on conflict | row moves to Accepted; meter updates |
| My Activities | 2-column list | row skeletons | per tab, with Discover or Create | retry | status chip updates |
| Profile (own and others) | header beside mosaic | avatar and mosaic skeleton | "No Moments yet" (own: how to add) | not found / retry | toast "Saved" |
| Moments gallery | 3-column mosaic | tile blur placeholders | Following: suggest For everyone | retry tile or page | new tiles append |
| Vertical video | centred 9:16, side actions | poster plus spinner | "No videos yet" with Discover | per-video "Can't play" with retry and skip | playback starts |
| Composer | media beside fields | per-file progress | pick-media prompt | per-file retry; draft text kept | Processing, Held or Published |
| Photo post / comments | media left, comments right | skeleton | "Be the first to comment" | unsent comment kept with retry | comment appears; like toggles (rollback on failure) |
| Memory | 3-column mosaic | mosaic skeleton | eligible: "Add the first memory" | not found / retry | contribution shows its status |
| Notifications | side panel | row skeletons | "You're up to date" | retry | read marker clears |
| Messages | list and thread side by side | bubble skeletons | "Chats appear when you join or accept someone" | "Not sent – retry"; read-only banner | message confirmed |
| Settings / privacy | section list beside form | form skeleton | e.g. "No one blocked" | inline field errors | toast "Saved" |
| Report / block | centred dialog | button spinner | not applicable | keep reason and text | what happens next |
| Auth | centred dialog | button spinner | not applicable | wrong or expired code, resend timer | return to the intended action |
| Admin | table plus detail drawer | table skeleton | "Queue clear" | retry; "already handled" on conflict | case closes, next opens |

Every interactive control on every screen also has hover, focus-visible, disabled (with reason) and busy states.

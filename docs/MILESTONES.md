# Development Milestones

Order differs from the brief's outline in three ways, for dependency reasons: blocking arrives in M3 (every later query filters on it); basic image processing arrives in M3 (avatars and activity covers need it); account deletion and export sit in M9. Staging exists from M0 and each milestone is a vertical slice, so backend never waits for frontend.

**Definition of done (all milestones):** every task `DONE`; acceptance criteria met; CI green; deployed to staging; the milestone's flows demonstrated there; documentation updated; no open severity-1 or 2 defect.


## M0: Project setup and technical foundation
- **Objective:** A runnable, tested, deployable empty system.
- **Scope:** Monorepo, database, config, CI, HTTP base, staging.
- **Depends on:** nothing
- **Decisions and notes:** Decisions D-01 and D-23.
- **Deliverables:** Repository, CI, staging URL.
- **Acceptance criteria:** A change merged to main is tested and visible on staging.
- **Testing:** Smoke, config and header tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (6):** MV-OPS-001, MV-OPS-002, MV-OPS-003, MV-OPS-004, MV-OPS-005, MV-OPS-006
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-OPS-001
  2. MV-OPS-002, MV-OPS-003
  3. MV-OPS-004, MV-OPS-005
  4. MV-OPS-006

## M1: Frontend foundation and design system
- **Objective:** The approved identity as reusable, accessible components.
- **Scope:** Tokens, type, primitives, overlays, shell, API client.
- **Depends on:** M0
- **Decisions and notes:** D-20. Can run in parallel with M2 after M0.
- **Deliverables:** Themed shell and component gallery.
- **Acceptance criteria:** Both themes pass contrast; navigation correct at three breakpoints.
- **Testing:** Component, axe, viewport tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (6):** MV-UI-001, MV-UI-002, MV-UI-003, MV-UI-004, MV-UI-005, MV-UI-006
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-UI-001
  2. MV-UI-002
  3. MV-UI-003
  4. MV-UI-004
  5. MV-UI-005
  6. MV-UI-006

## M2: Backend foundation, database and authentication
- **Objective:** Secure accounts end to end.
- **Scope:** Identity data, queue, email, limits, sessions, auth flows and UI.
- **Depends on:** M0, M1
- **Decisions and notes:** D-02, D-03, D-04, D-18.
- **Deliverables:** Working register, one-time, login, recovery on staging.
- **Acceptance criteria:** Session security suite green; real email delivered on staging.
- **Testing:** Integration, session security, E2E.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (10):** MV-AUTH-001, MV-AUTH-002, MV-AUTH-003, MV-AUTH-004, MV-AUTH-005, MV-AUTH-006, MV-AUTH-007, MV-AUTH-008, MV-AUTH-009, MV-AUTH-010
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-AUTH-001, MV-AUTH-002, MV-AUTH-004
  2. MV-AUTH-003, MV-AUTH-005
  3. MV-AUTH-006, MV-AUTH-009
  4. MV-AUTH-007
  5. MV-AUTH-008
  6. MV-AUTH-010

## M3: Profiles, preferences and blocking
- **Objective:** People can describe themselves and control privacy.
- **Scope:** Images for avatars, profiles, settings, blocking, categories.
- **Depends on:** M1, M2
- **Decisions and notes:** —
- **Deliverables:** Profile and settings screens.
- **Acceptance criteria:** UF-17 core works; metadata stripped.
- **Testing:** Upload fixtures, serializer, E2E.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (9):** MV-PROF-001, MV-PROF-002, MV-PROF-003, MV-ACT-001, MV-PROF-004, MV-PROF-005, MV-PROF-006, MV-PROF-007, MV-PROF-008
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-PROF-001, MV-ACT-001, MV-PROF-005
  2. MV-PROF-002, MV-PROF-003
  3. MV-PROF-004, MV-PROF-006
  4. MV-PROF-007
  5. MV-PROF-008

## M4: Activity creation and management
- **Objective:** Hosts can publish and manage activities with private locations.
- **Scope:** Models, create, detail, edit, cancel, lifecycle, maps.
- **Depends on:** M1, M2, M3
- **Decisions and notes:** D-05, D-16, D-24.
- **Deliverables:** Create-to-cancel flow.
- **Acceptance criteria:** No exact location in any public response.
- **Testing:** Rule, leak and clock tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (10):** MV-ACT-002, MV-ACT-003, MV-ACT-004, MV-ACT-005, MV-ACT-006, MV-ACT-007, MV-ACT-008, MV-ACT-009, MV-ACT-010, MV-ACT-011
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-ACT-002, MV-ACT-003, MV-ACT-004
  2. MV-ACT-005, MV-ACT-009
  3. MV-ACT-006, MV-ACT-010
  4. MV-ACT-007
  5. MV-ACT-008, MV-ACT-011

## M5: Location-based discovery
- **Objective:** Anyone can find activities nearby.
- **Scope:** Query, search, feed, filters, map, share.
- **Depends on:** M4
- **Decisions and notes:** D-06.
- **Deliverables:** Discover destination.
- **Acceptance criteria:** Correct results at known distances; query target met on fixtures.
- **Testing:** Geographic, EXPLAIN, UI tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (7):** MV-DISC-001, MV-DISC-002, MV-DISC-003, MV-DISC-004, MV-DISC-005, MV-DISC-006, MV-DISC-007
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-DISC-001, MV-DISC-003, MV-DISC-007
  2. MV-DISC-002, MV-DISC-004
  3. MV-DISC-005, MV-DISC-006

## M6: Join requests and participant management
- **Objective:** Safe, race-free participation.
- **Scope:** State machine, transactions, host and participant UI.
- **Depends on:** M1, M2, M3, M4
- **Decisions and notes:** —
- **Deliverables:** Request-to-meeting-point loop.
- **Acceptance criteria:** Overbooking suite passes repeatedly.
- **Testing:** Concurrency, authorisation, leak, E2E.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (9):** MV-JOIN-001, MV-JOIN-002, MV-JOIN-003, MV-JOIN-004, MV-JOIN-005, MV-JOIN-006, MV-JOIN-007, MV-JOIN-008, MV-JOIN-009
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-JOIN-001
  2. MV-JOIN-002
  3. MV-JOIN-003
  4. MV-JOIN-004
  5. MV-JOIN-005
  6. MV-JOIN-006
  7. MV-JOIN-007, MV-JOIN-008, MV-JOIN-009

## M7: Notifications
- **Objective:** People learn what happens, only if they agreed to.
- **Scope:** In-app, sockets, email, PWA, push, nearby.
- **Depends on:** M0, M1, M2, M3, M5, M6
- **Decisions and notes:** D-12.
- **Deliverables:** Notification centre and push.
- **Acceptance criteria:** Consent suite passes; push verified on real devices.
- **Testing:** Consent, handler, device tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (8):** MV-NOTIF-001, MV-NOTIF-002, MV-NOTIF-003, MV-NOTIF-004, MV-NOTIF-005, MV-NOTIF-006, MV-NOTIF-007, MV-NOTIF-008
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-NOTIF-001, MV-NOTIF-002, MV-NOTIF-005
  2. MV-NOTIF-003
  3. MV-NOTIF-004, MV-NOTIF-006
  4. MV-NOTIF-007, MV-NOTIF-008

## M8: Activity communication
- **Objective:** Accepted participants can coordinate privately.
- **Scope:** Chat data, API, real time, lifecycle, UI.
- **Depends on:** M3, M4, M6, M7
- **Decisions and notes:** D-07.
- **Deliverables:** Activity chat.
- **Acceptance criteria:** Removed users lose access instantly.
- **Testing:** Socket, authorisation, clock tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (5):** MV-MSG-001, MV-MSG-002, MV-MSG-003, MV-MSG-004, MV-MSG-005
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-MSG-001
  2. MV-MSG-002
  3. MV-MSG-003, MV-MSG-004
  4. MV-MSG-005

## M9: Safety, moderation and privacy
- **Objective:** The platform can be operated safely.
- **Scope:** Reports, console, abuse controls, deletion, export.
- **Depends on:** M2, M4, M6, M7, M8
- **Decisions and notes:** D-10, D-25.
- **Deliverables:** Moderator console.
- **Acceptance criteria:** A report can be handled end to end and is audited. Suitable point for a private activities-only beta once deployed per M14 operations tasks.
- **Testing:** E2E, audit, deletion tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (10):** MV-SAFE-001, MV-SAFE-002, MV-SAFE-003, MV-MOD-001, MV-MOD-002, MV-MOD-003, MV-MOD-004, MV-SAFE-004, MV-PRIV-001, MV-PRIV-002
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-SAFE-001, MV-MOD-001
  2. MV-SAFE-002, MV-MOD-003, MV-SAFE-004, MV-PRIV-001
  3. MV-SAFE-003, MV-MOD-002, MV-PRIV-002
  4. MV-MOD-004

## M10: Moments foundation and social profiles
- **Objective:** Social foundations with privacy first.
- **Scope:** Data, visibility engine, follows, social profile, privacy settings.
- **Depends on:** M3, M6
- **Decisions and notes:** D-13, D-22.
- **Deliverables:** Visibility engine and profiles.
- **Acceptance criteria:** Visibility matrix passes before any post can be created.
- **Testing:** Matrix, constraint, follow tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (5):** MV-MOM-001, MV-MOM-002, MV-MOM-003, MV-MOM-004, MV-MOM-005
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-MOM-001
  2. MV-MOM-002, MV-MOM-003, MV-MOM-005
  3. MV-MOM-004

## M11: Photo and video publishing and interaction
- **Objective:** Participants publish and interact safely.
- **Scope:** Pipelines, posts, likes, comments, tags, reporting, notifications.
- **Depends on:** M2, M3, M4, M7, M9, M10
- **Decisions and notes:** D-08, D-09, D-11, D-15, D-17.
- **Deliverables:** Publishing flow for photo and video.
- **Acceptance criteria:** Metadata absent; screening fails closed; takedown works.
- **Testing:** Pipeline, permission, E2E.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (13):** MV-MEDIA-001, MV-MEDIA-002, MV-MEDIA-003, MV-MEDIA-004, MV-MEDIA-005, MV-MEDIA-006, MV-MOM-006, MV-MOM-007, MV-MOM-008, MV-MOM-009, MV-MOM-010, MV-MOM-011, MV-MOM-012
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-MEDIA-001
  2. MV-MEDIA-002
  3. MV-MEDIA-003, MV-MEDIA-004, MV-MEDIA-005
  4. MV-MEDIA-006
  5. MV-MOM-006
  6. MV-MOM-007, MV-MOM-008
  7. MV-MOM-009, MV-MOM-010, MV-MOM-011
  8. MV-MOM-012

## M12: Vertical video feed and media delivery
- **Objective:** Immersive discovery of experiences.
- **Scope:** Feeds, player, gallery, sharing.
- **Depends on:** M1, M5, M10, M11
- **Decisions and notes:** —
- **Deliverables:** Moments destination.
- **Acceptance criteria:** Smooth playback on real iOS and Android.
- **Testing:** Feed matrix, load, device tests.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (5):** MV-MOM-013, MV-MOM-014, MV-MOM-015, MV-MOM-016, MV-MOM-017
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-MOM-013
  2. MV-MOM-014, MV-MOM-016
  3. MV-MOM-015, MV-MOM-017

## M13: Collaborative activity memories
- **Objective:** Groups build memories together.
- **Scope:** Memory API, page, host controls.
- **Depends on:** M11, M12
- **Decisions and notes:** D-14.
- **Deliverables:** Collaborative memories.
- **Acceptance criteria:** Each viewer sees only permitted contributions.
- **Testing:** Visibility, two-user E2E.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (3):** MV-MEM-001, MV-MEM-002, MV-MEM-003
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-MEM-001
  2. MV-MEM-002
  3. MV-MEM-003

## M14: Integration, testing and deployment
- **Objective:** Production readiness and launch.
- **Scope:** Journeys, security, accessibility, performance, operations.
- **Depends on:** M0, M9, M11, M12, M13
- **Decisions and notes:** D-19, D-21.
- **Deliverables:** Production release.
- **Acceptance criteria:** Launch checklist signed.
- **Testing:** All suites and drills.
- **Completion:** definition of done above plus the acceptance criteria.
- **Tasks (7):** MV-TEST-001, MV-TEST-002, MV-TEST-003, MV-TEST-004, MV-OPS-007, MV-OPS-008, MV-OPS-009
- **Order:** waves run in sequence; tasks inside one wave are independent of each other.
  1. MV-TEST-001, MV-OPS-007, MV-OPS-008
  2. MV-TEST-002, MV-TEST-003, MV-TEST-004
  3. MV-OPS-009

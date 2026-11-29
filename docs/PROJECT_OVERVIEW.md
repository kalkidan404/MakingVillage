# MakeVillage: Project Overview

**Tagline:** Good things happen together.
**Core message:** Find your people. Make something happen.
**Type:** Location-based activity discovery and participation platform (responsive web application).

> **Scope Revision:** This document reflects the approved Version 1 scope. Messaging/chat, social-media feeds (Moments, likes, comments, followers, memories), and dedicated moderation/admin workflows are excluded from Version 1.

## 1. Problem and promise
People often want to do something and lack company. MakeVillage turns that intention into a plan: post what you want to do, let nearby people ask to join, choose who comes, and meet up.

**Product loop:** Discover → Request to join → Host approval → Meet up → Create your own activity.

## 2. What it is not
- Not a dating app, not a ticketing platform, not a social network, and not a messaging app.
- No payments or tickets.
- No direct messages, group chats, photo/video feeds, likes, comments, or follower counts.
- Interaction between users happens through the activity discovery and request-to-join participation workflow.

## 3. Actors
| Actor | Definition |
|---|---|
| Guest | Not signed in. Browses public activities and approximate locations. |
| Member | Persistent verified adult (18+) account. Can create, discover, and request to join activities. |
| Host | Member who created an activity (a role per activity). |
| Participant | Member accepted into an activity (a role per activity). |

## 4. Scope of Version 1
**In:**
- Authentication and user accounts (registration, login, logout, session management, email verification, password reset/change, profile editing, basic preferences).
- Location-based activity discovery (browse, search, filter by category/date/time/distance, approximate public location, guest browsing).
- Activity creation and management (3-step creation flow, edit, cancel, pause/resume joining, capacity management).
- Request-to-join participation system (request, withdraw, host accept/reject with transactional capacity protection, leave, remove participant).
- Exact meeting location privacy (stored separately, revealed only to host and accepted participants).
- Essential in-app notifications (join requests, accept/reject decisions, activity updates/cancellations).
- Light mode ("Warm porcelain") and Dark mode ("Warm espresso") matching the approved Figma designs.

**Excluded / Future:**
- Direct messaging, group chat, Socket.IO real-time messaging.
- Moments, short-video feeds, photo/video social posts, likes, comments, follows, collaborative memories.
- Content moderation dashboards, moderator roles, moderation queues.
- Native mobile apps, payments, recurring activities, waitlists.

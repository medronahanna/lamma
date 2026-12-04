# LAMMA – Social Activity Platform (frontend)

Turn shared interests into real plans. React 18 + Vite, no backend: data lives in `localStorage` and syncs live between browser tabs.

    npm install
    npm run dev        # http://localhost:5173
    npm run build      # production build in dist/

## Accounts
Sign in on the login page with your **username or email** and password (nothing is pre-filled and there is no one-click login).

| Name | Role | Username | Email | Password |
|---|---|---|---|---|
| Abdallah Ahmed | Admin Panel | `abdallah_admin` | abdallah@lamma.app | `Abdallah@2026` |
| Medrona Hanna | Member & Organizer | `medrona_h` | medrona@lamma.app | `Medrona@2026` |
| Yassmin Yasser | Member & Organizer | `yassmin_y` | yassmin@lamma.app | `Yassmin@2026` |
| Shahd Ahmed | Member & Organizer | `shahd_a` | shahd@lamma.app | `Shahd@2026` |
| Demiana Hany | Member & Organizer | `demiana_h` | demiana@lamma.app | `Demiana@2026` |

Passwords live in `src/data/mockUsers.js` (frontend-only data). Each browser tab keeps its own session (`sessionStorage`), so open several tabs to show different roles side by side.

## Features
- Auth, roles (guest / member / organizer / admin), sign-up with validation
- Discover: search, filters, recommendations with explanations, Leaflet map, **voice search** (EN / Egyptian Arabic)
- Activity details: join / waiting list / automatic promotion, organizer management, reviews, share, report
- Create activity (organizer), auto-completion of past activities, group chat per activity (kept in sync with participants)
- Messages: group + direct chats, unread badges, **voice dictation**
- **Friends**: requests, accept / decline, find people by shared interests, message friends
- **Notifications**: join requests, decisions, waiting-list promotion, cancellations, friend requests, reviews, unlocked badges
- Profiles, achievements, Top 10 rankings (all-time / monthly / weekly), per-profile category chart
- **Admin dashboard**: overview with charts (recharts), users (list of all registered users, **ban**, **timeout** for 1 hour / 24 hours / 7 days / custom, organizer role), activities (cancel / delete), categories (add / hide), moderation reports

Palette (strict): #176B5B, #36A889, #F4F1E8, #F4B942, #252B2A (tints are colour-mix() of these).

## Logo
Three overlapping circles = three people (or interests) coming together. «لمّة» (lamma) means a gathering.
Source files: `src/components/common/Logo.jsx`, `public/favicon.svg`, `public/logo.svg`, `src/assets/logo/`.

## Notes
- Voice input uses the Web Speech API (Chrome / Edge). Other browsers show a disabled mic button.
- Seed data is versioned (`seed-v5`); bumping the version in `src/services/seed.js` re-seeds every browser.

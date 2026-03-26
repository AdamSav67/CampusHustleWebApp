# Campus Hustle MVP (Expo + Firebase)

Production-minded MVP implementation for **Campus Hustle**, a URI-only peer-to-peer campus services marketplace.

## What is included

### Frontend (React Native + Expo)
- URI email-only auth flow (client validation)
- Home feed + service details
- Search by keyword/category/price
- Service CRUD (create/edit/delete)
- Booking request workflow
- Booking status management (`pending`, `accepted`, `rejected`, `completed`)
- Review submission (after completed bookings)
- Profile editing + provider rating display
- Basic maps location display and Google Maps handoff
- Contact provider button (`mailto:`)
- Lightweight AI helper: generate service descriptions

### Backend (Firebase)
- Firestore schema with normalized IDs
- Strict security rules (URI domain + ownership + booking boundaries)
- Cloud Functions:
  - `upsertUserProfile` (server-side profile guard)
  - `generateServiceDescription` (OpenAI-powered helper)
  - `onReviewCreated` (recompute provider average rating)

## Project structure

```text
.
├── mobile/                   # Expo React Native app
│   ├── App.tsx
│   └── src/
│       ├── components/
│       ├── context/
│       ├── navigation/
│       ├── screens/
│       ├── services/
│       ├── theme/
│       └── types/
├── functions/                # Firebase Cloud Functions (TypeScript)
│   └── src/index.ts
├── docs/
│   ├── FIRESTORE_SCHEMA.md
│   ├── SECURITY.md
│   └── SETUP.md
├── firestore.rules
├── firestore.indexes.json
└── firebase.json
```

## Quick start

1. Follow `docs/SETUP.md`
2. Deploy Firebase rules/indexes/functions
3. Start app:

```bash
npm run bootstrap
npm run mobile:start
```

## Sample implementation references

- **Auth flow:** `mobile/src/context/AuthContext.tsx`, `mobile/src/services/authService.ts`
- **Create service:** `mobile/src/screens/ServiceFormScreen.tsx`, `mobile/src/services/serviceService.ts`
- **Booking request flow:** `mobile/src/screens/ServiceDetailScreen.tsx`, `mobile/src/services/bookingService.ts`

## Notes

This implementation is intentionally scoped for MVP speed and safety: low operational complexity, no heavy real-time systems, no payment integration, and clear security-first boundaries.

# Campus Hustle MVP Setup Guide

## 1) Prerequisites

- Node.js 20+
- npm 10+
- Firebase CLI (`npm i -g firebase-tools`)
- Expo CLI (`npm i -g expo`) or use `npx expo`

## 2) Firebase project setup

1. Create a Firebase project.
2. Enable **Authentication** > **Email/Password**.
3. Enable **Cloud Firestore**.
4. Enable **Cloud Functions** (Blaze plan required for external API calls).
5. Copy your web app Firebase config values.

## 3) Configure project identifiers

Update `.firebaserc`:

```json
{
  "projects": {
    "default": "your-real-project-id"
  }
}
```

## 4) Install dependencies

From repo root:

```bash
npm run bootstrap
```

## 5) Environment variables

Create `/workspace/mobile/.env` (or your preferred Expo env strategy):

```bash
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

For Functions runtime secrets:

```bash
firebase functions:secrets:set OPENAI_API_KEY
# optional
firebase functions:secrets:set OPENAI_MODEL
```

Then deploy functions with secret bindings:

```bash
firebase deploy --only functions
```

## 6) Deploy rules + indexes + functions

```bash
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only functions
```

## 7) Run mobile app

```bash
npm run mobile:start
```

Then use Expo QR code on your device/simulator.

## 8) Validate auth domain lock

- Try signing up with non-URI email: should fail client-side.
- Attempt non-URI token writes directly: should fail via Firestore rules.

## 9) MVP smoke test flow

1. Sign up with `@uri.edu` email.
2. Create profile bio/photo URL.
3. Create a service listing.
4. On another test account, request booking.
5. Provider accepts, then marks completed.
6. Requester leaves review.
7. Verify provider rating updates on profile.

---

## Minimal production hardening (next steps)

- Add Cloud Storage for image uploads.
- Add moderation/reporting workflow.
- Add App Check and rate limits for callable functions.
- Add error tracking (e.g., Sentry).

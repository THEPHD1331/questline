# Questline

Use Node.js 24.18 or later. Run `npm ci` and `npm run dev` for development.
For the built app, run `npm run build` followed by `npm start`. The default address is
http://127.0.0.1:3000. HOST and PORT configure the listener.

## Firebase

Enable Email/Password in Firebase Authentication and create the default Firestore database.
Publish firestore.rules to restrict Firestore access to the server. The API verifies
Firebase ID tokens and uses the signed-in UID for all private data.

Set VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID,
VITE_FIREBASE_STORAGE_BUCKET, VITE_FIREBASE_MESSAGING_SENDER_ID and VITE_FIREBASE_APP_ID
in .env.local before building. Set GOOGLE_APPLICATION_CREDENTIALS to an absolute path
outside this repository in .env.local or the server environment. Never prefix that
variable with VITE_. On managed hosting use an attached service identity instead.
Keep the same Firebase project ID at build time and runtime. Serve the Node API
alongside the frontend over HTTPS. Static hosting alone omits /api/account.

## Profiles

Create an account to save progress across devices. Sign-in persists for the tab.
Users have a private users/{uid} document and a leaderboard/{uid} summary.
The home screen shows registered members ranked by total EXP, with equal scores
sharing a rank. The table refreshes every 15 seconds. Emails and tasks remain private.
Custom tasks count towards EXP, so rankings rely on self-reported activity.
Demo progress stays in the browser. Existing SQLite data is not imported.

Run npm test for two-account API tests. To use a local Firestore emulator instead of
the in-memory test double, start it and set FIRESTORE_EMULATOR_HOST to 127.0.0.1:8189.
Run npm run lint and npm run build before deploying.

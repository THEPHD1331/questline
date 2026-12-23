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

### Vercel

Use the Vite preset with the repository root as the project root. In Settings →
Environment Variables, copy the six VITE_FIREBASE_* entries listed above from
the Firebase web app configuration into Production and any trusted Preview
environment you use. Use the web app's apiKey value without surrounding quotes.
Vite embeds these public values at build time. Redeploy after changing them.

The api/account.ts function also needs server credentials for the same project.
If Application Default Credentials are unavailable, set FIREBASE_SERVICE_ACCOUNT_JSON
as a sensitive server-only variable containing the complete service account JSON.
Never use a VITE_ prefix for this credential or upload the local credentials path.
Keep production credentials out of untrusted previews. Verify a registered login
and check that /api/account returns JSON after deployment.

## Profiles

Create an account to save progress across devices. Sign-in persists for the tab.
Users have a private users/{uid} document and a leaderboard/{uid} summary.
The leaderboard shows registered members ranked by total EXP, with equal scores
sharing a rank. The table refreshes every 15 seconds. Emails and tasks remain private.
Custom tasks count towards EXP, so rankings rely on self-reported activity.
Demo progress stays in the browser. Existing SQLite data is not imported.

Run npm test for two-account API tests. To use a local Firestore emulator instead of
the in-memory test double, start it and set FIRESTORE_EMULATOR_HOST to 127.0.0.1:8189.
Run npm run lint and npm run build before deploying.

## Quests

Daily quests and workout templates reset at midnight in the account's saved
time zone. Each daily quest earns its base EXP once per day. On a completed physical card, Do more logs an extra set and Undo set removes the latest extra set. Each set counts as one completion. The app archives daily
counts and points before clearing checkmarks. Personal quests keep their original completion across days.
Old suggestions are retained only as a scoring lookup for past completions.
Unfinished personal quests from the old system need a category before use.

In Physical Growth, open Templates and choose New template. Name the workout,
add one or more exercises, and save. You can copy a personal quest into the
editor or build each exercise from scratch. Complete one row or all remaining
rows together. Use Add to template on a workout card to start a template or append an exercise. Saving a template awards no points.

The server and demo share the scoring rules in src/data/catalog.ts.
The DSA list follows [NeetCode 150](https://neetcode.io/practice/practice/neetcode150)
with [LeetCode link metadata](https://github.com/krmanik/Anki-NeetCode/blob/main/neetcode-150-list.json).
Some LeetCode problems require Premium.

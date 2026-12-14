# FS Training Tracker

Training diary for freestyle football. Sign-in uses an FSMeet profile.

## Stack

- Next.js on port **3005**
- FSMeet OAuth (Authorization Code + PKCE)
- MariaDB for synced sessions, IndexedDB on the phone
- Docker / GitHub Actions → Docker Hub (`nilsfs7/fsmeet-training`)

## Local development

```bash
cp .env.example .env
docker compose up -d mysql adminer
npm install
npm run dev
```

Open `http://localhost:3005`. Adminer is on port `6080`. From the host, MariaDB is `127.0.0.1:3309`. Inside Compose it is `mysql:3306`.

Sign-in uses `FSMEET_API_URL` from the environment. Locally that is `.env`. Images get it from CI: staging on `dev`, `https://api.fsmeet.dffb.org/v1` on `main`. The production site is `https://training.fsmeet.com`.

## Usage statistics (admin)

`/admin` shows usage statistics: total users, users active in the last 7 days, 30 days, and 12 months, and a list of users with username, display name, signup, and last activity. `GET /api/admin/usage` returns the same data as JSON.

Only admins can open it. An admin is a signed-in user whose FSMeet username (`sub` from userinfo) matches one of the comma-separated names in `ADMIN_FSMEET_SUBS`. The default is `fsmeet`. The display name is never used. Other signed-in users get a 404.

Admins are administrative accounts and never log training. After sign-in, and whenever they open a diary page or `/login`, they are redirected to `/admin`. `/admin` has its own layout without the diary navigation and a visible `Abmelden` button that signs out through `POST /api/auth/logout` and ends on `/login`. Admins are not counted in the statistics, do not appear in the user list, and their visits are not recorded in `last_seen_at`.

Last activity is the latest of `users.last_seen_at` and the user's newest session `created_at` or `updated_at`. `last_seen_at` is updated on signed-in page loads and on calls to `/api/sessions` and `/api/settings`, at most once every 5 minutes per user.

Each user on `/admin` links to their public FSMeet profile, `{base}/users/{username}`, opened in a new tab. The base is `FSMEET_WEB_URL` if set. Otherwise it is `https://dev.fsmeet.dffb.org` when `FSMEET_API_URL` points at the staging API (`api.dev.fsmeet.dffb.org`), and `https://fsmeet.com` in every other case, including local development. `GET /api/admin/usage` includes the same `profileUrl` per user.

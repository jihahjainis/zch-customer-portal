# Zch Customer Portal

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router, TypeScript)
- **[Auth.js / next-auth v5](https://authjs.dev)** — Google OAuth2
- **[Redux Toolkit](https://redux-toolkit.js.org)** — app state (directory data, email-reveal UI state)
- **[Vitest](https://vitest.dev) + React Testing Library** — unit tests


## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Google OAuth2 setup

1. Go to the [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project.
2. **APIs & Services → OAuth consent screen**: configure it (External is fine for testing), add your own Google account as a test user if the app is in "Testing" publishing status.
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**
   - Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
   - (Add your production URL's equivalent `/api/auth/callback/google` when you deploy.)
4. Copy the generated **Client ID** and **Client Secret**.

### 3. reqres.in API key

The assignment's endpoint, `reqres.in/api/users`, now requires a free API
key (a change on reqres.in's side, discovered while building this — the
endpoint returns `401 missing_api_key` without one). Get one at
[app.reqres.in/api-keys](https://app.reqres.in/api-keys).

### 4. Environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

```bash
AUTH_SECRET=          # npx auth secret
AUTH_GOOGLE_ID=        # from step 2
AUTH_GOOGLE_SECRET=    # from step 2
REQRES_API_KEY=        # from step 3
```

### 5. Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also type-checks and lints via Next.js) |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run the unit test suite once (Vitest) |
| `npm run test:watch` | Run tests in watch mode |



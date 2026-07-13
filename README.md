# MeetSphere

MeetSphere is a portfolio-ready one-to-one language exchange platform. Learners build trustworthy profiles, discover compatible partners, manage connections, message and call safely, and run guided practice sessions with private vocabulary notes.

The repository is ready for a personal Supabase and Stream setup. No company or connected Supabase account should be linked or used.

## Product Highlights

- Email/password authentication, email confirmation, Google OAuth, and password recovery.
- Three-step onboarding with username availability, avatar upload, languages, timezone, goals, and practice preferences.
- URL-backed, database-filtered discovery with cursor pagination and transparent match reasons.
- Complete received, sent, accepted, cancelled, and removed connection states.
- Server-authorized Stream channels restricted to active friendships.
- Member-only Stream video calls with call-scoped tokens, a device lobby, permission recovery, retry, and rejoin states.
- Guided 15, 25, or 45-minute practice sessions, prompts, lifecycle state, and private notes.
- Realtime notification invalidation, optimistic unread state, and server-enforced notification preferences.
- Public profiles, report/block controls, blocked-user management, and account deletion.
- Suspended-account status and deletion experience plus admin report review, direct suspension/restoration, pagination, and moderation audit history.
- Responsive desktop icon rail, tablet rail, and mobile bottom navigation.
- Light and dark MeetSphere themes built from owned shadcn components and OKLCH tokens.

## Stack

Frontend: React 18, Vite, React Router, TanStack Query, React Hook Form, Zod, Zustand, Tailwind, shadcn/ui, Supabase JS, and Stream Chat/Video.

Backend: Node.js, Express, Zod, Supabase server client, Stream Chat server SDK, Stream Node SDK, Helmet, rate limiting, and structured request logs.

Quality: Vitest, React Testing Library, Supertest, ESLint, and GitHub Actions.

## Architecture

The browser uses Supabase Auth, avatar Storage, and notification Realtime with a publishable key. Privileged data writes, Stream resource creation, account status enforcement, and moderation run through the Express BFF. Secrets never enter the frontend bundle.

## Local Setup

1. Install dependencies:

   ```bash
   npm ci
   npm ci --prefix frontend
   npm ci --prefix backend
   ```

2. Create `frontend/.env` and `backend/.env` from their example files.
3. Create a separate personal Supabase project and follow [supabase/README.md](supabase/README.md).
4. Create a Stream application and add its key to both environments and its secret only to the backend.
5. Run the backend and frontend in separate terminals:

   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```

   On Windows, start both in separate visible terminals with one command:

   ```bat
   start.bat
   ```

   Close the two terminal windows to stop the servers.

6. Open `http://localhost:5173`.

## Commands

```bash
npm run lint                 # frontend ESLint
npm run test                 # backend and frontend unit/API tests
npm run build --prefix frontend
npm run check                # lint, tests, and production build
start.bat                    # Windows: start frontend and backend
```

## Project Structure

```text
backend/src/          Express controllers, routes, schemas, middleware, services
frontend/src/         feature modules, owned UI primitives, routes, stores, API client
supabase/migrations/  forward-only personal-project SQL migrations
PRODUCT.md            product scope, users, principles, and boundaries
DESIGN.md             visual system, layout, motion, and accessibility rules
.github/workflows/    automated quality gates
```

## Verification Status

Local lint, 48 focused unit/API tests, and the production frontend build pass. Full authenticated workflow verification requires the manually created personal Supabase and Stream environments; the connected company Supabase account is intentionally never used.

Known performance characteristic: Stream Chat is a large lazy-loaded route chunk. It does not block the initial authentication or app-shell bundle.

## Interview Talking Points

- Why Supabase owns identity and relational authorization while Stream owns communication infrastructure.
- Why Express remains the policy boundary even though Supabase offers a Data API.
- How RLS, BFF checks, member-only provisioning, account status, and moderation audit logs provide defense in depth.
- How a narrow one-to-one scope made mobile behavior, recovery states, safety, and guided practice complete.
- How request IDs, focused tests, CI, health checks, and documented tradeoffs make the project reliable without unnecessary operational tooling.

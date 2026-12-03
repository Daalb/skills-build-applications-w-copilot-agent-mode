# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Implement from the data tier outward. Keep the frontend responsible for rendering and user interaction, the API responsible for validation and application behavior, and Mongoose responsible for persisted shape and field validation. Do not add authentication in this exercise.

- **Presentation tier decision:** Use the shared API client for relative `/api` requests. Keep route-level pages focused on rendering and interaction, with accessible loading, empty, success, and error states.
- **Logic tier decision:** Keep Express routes thin and delegate behavior to service functions. Validate request shape and referenced records before writes, and return deliberate 4xx responses for invalid or unknown input rather than exposing cast or validation errors as 500s.
- **Data tier decision:** Define required fields, defaults, and relationships in Mongoose schemas. Seed stable demo records with upserts; preserve unrelated records and reconcile a demo user's previous team membership when moving that fixture.
- **Activity tracking approach:** Accept only the user, team, activity type, and minutes from the client. Verify both referenced records, calculate points in the logic tier, and persist the activity with its occurrence time.
- **Team management approach:** Require a non-empty name, preserve the submitted name and mascot, and default members to an empty array. Keep user/team membership relationships consistent when members are assigned.
- **Leaderboard approach:** Sum persisted activity points per team, include teams without activity with zero points, sort highest total first, and assign ranks starting at 1.
- **Workout suggestions approach:** Find the user by email, use their fitness goal and recent activity to choose a relevant stored workout, and include a reason for the first suggestion. Return a deliberate 4xx response when no user matches.

## Test plan

Run checks in dependency order: data contracts, API contracts, frontend contracts, then both builds.

- **Data contracts:** `npm run test:data --prefix octofit-tracker/backend` — checks model required fields/defaults and that seeding is representative, idempotent, and preserves unrelated data. Failures point to schema or seed behavior.
- **API contracts:** `npm run test:api --prefix octofit-tracker/backend` — checks endpoint status codes, input/reference validation, persisted activity/team data, leaderboard totals/ranks, and workout recommendations. Failures point to route or service behavior, or its use of the data layer.
- **Frontend contracts:** `npm test --prefix octofit-tracker/frontend` — checks API-backed page content and accessible loading, empty, and error states. Failures point to presentation, routing, or API-client integration.
- **Backend build:** `npm run build --prefix octofit-tracker/backend` — TypeScript type-check. Failures indicate backend type or module errors not necessarily exercised by tests.
- **Frontend build:** `npm run build --prefix octofit-tracker/frontend` — TypeScript type-check and Vite production build. Failures indicate frontend type, module, or bundling errors not necessarily exercised by tests.

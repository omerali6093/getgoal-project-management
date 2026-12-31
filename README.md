# TeamFlow

Built: sign-up, sign-in, team, projects, task creation and start. Not yet: files, submissions, reviews, comments, notifications, profile, tests.

Needs Node 22 and MySQL 8.

    cd server && cp .env.example .env   # edit values
    npm install && npm run migrate -- --name init && npm run seed && npm run dev

    cd web && cp .env.example .env.local
    npm install && npm run dev          # http://localhost:3000

For a local web development server, the API defaults to `http://localhost:4000/api`. Set `NEXT_PUBLIC_API_URL` in `web/.env.local` when the API runs elsewhere, and restart Next.js after changing it. Production builds require `NEXT_PUBLIC_API_URL` to be configured.

Sign in as manager@teamflow.local with your SEED_PASSWORD.
Production: `npm run build && npm start` in each folder (run `npx prisma migrate deploy` first).

## API (/api/auth)
- POST /login `{email,password}`: returns user and access token, sets refresh cookie
- POST /register `{name,email,password}`: creates an employee account and signs in; passwords must be at least 10 characters
- POST /refresh: rotates the refresh cookie
- POST /logout
- GET /me: needs `Authorization: Bearer <token>`

In production, serve web and API from the same site (the cookie is SameSite=Strict).

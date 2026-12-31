# TeamFlow Authentication

Email/password sign-in and account creation backed by a MySQL database. Successful authentication stays on the auth page and shows the signed-in account.

The auth-only migration drops project, task, team, attachment, submission, comment, notification, and activity tables, and removes the old user role and department fields. Back up any existing data you need before deploying it.

Needs Node 22 and MySQL 8.

    cd server && cp .env.example .env   # edit values
    npm install && npm run migrate -- --name init && npm run dev

    cd web && cp .env.example .env.local
    npm install && npm run dev          # http://localhost:3000

For a local web development server, the API defaults to `http://localhost:4000/api`. Set `NEXT_PUBLIC_API_URL` in `web/.env.local` when the API runs elsewhere, and restart Next.js after changing it. Production builds require `NEXT_PUBLIC_API_URL` to be configured.

Production: `npm run build && npm start` in each folder (run `npx prisma migrate deploy` first).

## API (/api/auth)
- POST /login `{email,password}`: returns user and access token, sets refresh cookie
- POST /register `{name,email,password}`: creates an account and signs in; passwords must be at least 10 characters
- POST /refresh: rotates the refresh cookie
- POST /logout
- GET /me: needs `Authorization: Bearer <token>`

In production, serve web and API from the same site (the cookie is SameSite=Strict).

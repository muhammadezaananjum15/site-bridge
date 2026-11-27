# SiteBridge

SiteBridge is a construction operations and workforce app. The production entry point runs the Next.js site and the Express API together; MongoDB stores accounts, sessions, projects, site logs, attendance, and job listings.

## Run locally

1. Install the dependencies with `npm install`.
2. Add a MongoDB connection string and database name to `sitebridge-next/.env.local`. Use `sitebridge-next/.env.example` as a guide. Keep the connection string private and out of source control.
3. In MongoDB Atlas, allow the development machine’s network address and use a database user with access only to this app’s database.
4. Start the site and API together with `npm run dev`, then open `http://localhost:3000`.

`GET /api/health` checks the API and MongoDB connection. Account creation and sign-in store password hashes and issue random, HTTP-only session cookies. MongoDB indexes enforce unique email addresses and expire old sessions.

## Production

Set `NODE_ENV=production`, `MONGODB_URI`, `MONGODB_DB`, and a strong `ADMIN_BOOTSTRAP_PASSWORD` in the deployment environment. Set `ADMIN_BOOTSTRAP_EMAIL` only when an administrator account should be seeded. Serve the app over HTTPS and allow the app host in the database network access list. Build with `npm run build` and start with `npm start`.

Do not commit `.env.local` or put database credentials in `NEXT_PUBLIC_*` variables.

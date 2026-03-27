# StrayHaven Backend

## Structure

- `src/server.js` - entrypoint
- `src/app.js` - express app setup + middleware
- `src/db.js` - MySQL connection pool
- `src/routes/` - route definitions
- `src/controllers/` - request handlers
- `src/services/` - shared service logic (auth middleware, token)
- `sql/schema.sql` - database schema

## Setup

1. Copy `.env.example` values into `.env` and set real DB credentials.
2. Create DB schema with `sql/schema.sql`.
3. Run:
   - `npm install`
   - `npm run dev`

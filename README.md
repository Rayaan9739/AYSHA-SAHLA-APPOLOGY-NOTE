# Sorry Sil

## Local development

1. In PowerShell, run `Copy-Item .env.example .env`, then set `DATABASE_URL` to your Neon PostgreSQL connection string.
2. Install dependencies with `npm install`.
3. Start the API in one terminal with `npm run server:dev`.
4. Start the Vite frontend in another terminal with `npm run dev`.

The frontend is available at `http://localhost:3000`; the API listens on port `3001`. Vite proxies local `/api` requests to the API. Database tables are created automatically when the API starts. Existing `surprise_*` settings and audio are migrated once into `site_config` and `site_audio`.

## Deployment

- Deploy the frontend to Vercel with `npm run build` and set the build-time `VITE_API_BASE_URL` to the backend's HTTPS origin (for example, `https://api.example.com`).
- Deploy the backend separately with `npm ci`, `npm run build:server`, and `npm run start:server`.
- Configure `DATABASE_URL`, `NODE_ENV=production`, `PORT`, and `CORS_ORIGINS` on the backend. `CORS_ORIGINS` must contain the exact deployed frontend origin(s), comma-separated.
- Keep `DATABASE_URL` only in the backend environment. It must not be added as a `VITE_` variable.

The backend exposes `GET /api/health`, `GET` and `PUT /api/config`, and `GET`, `POST`, and `DELETE /api/audio`.

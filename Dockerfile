# =====================================================================
# Lumen LMS — single-image deploy (API + built SPA in one container).
#
# Stage 1 builds the React client (Vite) with same-origin API calls
# (`VITE_API_BASE_URL=/api`), stage 2 installs the Express server and
# copies the client bundle in. `server/index.js` serves `client/dist`
# statically when it exists, so one Render web service hosts everything.
# =====================================================================

# ---------- Stage 1: client build ----------
FROM node:20-alpine AS client
WORKDIR /app/client

COPY client/package.json client/package-lock.json* ./
RUN npm ci

COPY client/ ./
# Same-origin API: the Express server mounts /api/* and serves the SPA,
# so the browser never needs a separate API hostname or CORS preflight.
ARG VITE_API_BASE_URL=/api
ARG VITE_SITE_URL=https://lms-ptit.onrender.com
ENV VITE_API_BASE_URL=$VITE_API_BASE_URL \
    VITE_SITE_URL=$VITE_SITE_URL \
    CI=true
RUN npm run build

# ---------- Stage 2: server runtime ----------
FROM node:20-alpine AS server
WORKDIR /app/server
ENV NODE_ENV=production

COPY server/package.json server/package-lock.json* ./
RUN npm ci --omit=dev

COPY server/ ./
COPY --from=client /app/client/dist /app/client/dist

# Render injects PORT (default 10000); env.js reads it automatically.
EXPOSE 5000

# Seed the admin account if ADMIN_* env vars are set (idempotent, safe
# to run on every boot), then start the API. `|| true` keeps the server
# booting even when seed vars are absent — seed can be re-run later via
# Render Shell: `node seeders/seedAdmin.js`.
CMD ["sh", "-c", "node seeders/seedAdmin.js || echo '[seed] skipped (ADMIN_* not set)'; exec node index.js"]

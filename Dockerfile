# syntax=docker/dockerfile:1
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
# Public URLs compiled into the bundle; they override .env.production.
ARG VITE_API_URL
ARG VITE_SITE_URL=https://and-dev.my.id
RUN npm run build

# Static site
FROM caddy:2-alpine AS web
COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
# Port 8080 needs no privileges.
RUN setcap -r /usr/bin/caddy && chown -R nobody:nobody /data /config
USER nobody
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8080/ || exit 1

# Link previews for /p/*, reusing the Netlify edge function
FROM node:22-alpine AS meta
WORKDIR /app
COPY docker/meta-server.mjs ./docker/
COPY netlify/edge-functions ./netlify/edge-functions
COPY package.json ./
USER node
EXPOSE 8081
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1:8081/healthz || exit 1
CMD ["node", "docker/meta-server.mjs"]

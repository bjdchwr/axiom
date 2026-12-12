# Axiom as a self-hosted static site: build with Node, serve with nginx.

# ---- Build stage ----
FROM node:22-alpine AS build
WORKDIR /app

# Install dependencies first so Docker can cache this layer
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# Copy the source and build. "prebuild" downloads Giac (19 MB, SHA-256 checked)
# and copies Pyodide into public/, then Vite writes the site to dist/.
COPY . .
RUN npm run build

# ---- Serve stage ----
FROM nginx:1.27-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
# 127.0.0.1, not localhost: Alpine's wget tries localhost as IPv6 (::1) first, and nginx
# listens on IPv4 only (docker/nginx.conf has no "listen [::]:80"), so localhost is refused.
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1

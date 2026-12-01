FROM node:22-bookworm-slim

WORKDIR /app

# OpenSSL required for Prisma SQLite engine on Debian slim
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# 1. Install and build backend
COPY backend/package*.json ./backend/
RUN cd backend && npm install --include=dev
COPY backend ./backend
RUN cd backend && npx prisma generate && npm run build

# 2. Install and build mobile web SPA
COPY mobile/package*.json ./mobile/
RUN cd mobile && npm install --include=dev
COPY mobile ./mobile
RUN cd mobile && npx expo export --platform web

ENV NODE_ENV=production
ENV PORT=4000
ENV DATABASE_URL="file:./dev.db"
ENV WEB_DIST_DIR="/app/mobile/dist"
ENV CORS_ORIGINS="*"

EXPOSE 4000

WORKDIR /app/backend
CMD ["sh", "-c", "npx prisma db push --skip-generate && node dist/src/server.js"]


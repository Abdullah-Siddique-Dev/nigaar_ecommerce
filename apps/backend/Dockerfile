# Medusa backend image.
# Build context MUST be the repository root (lockfile + workspaces live there):
#   docker build -f apps/backend/Dockerfile .

FROM node:22-bookworm-slim

WORKDIR /app

# Match packageManager in package.json
RUN npm install -g npm@11.19.1

# Install dependencies from the lockfile (cached layer)
COPY package.json package-lock.json .npmrc turbo.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/storefront/package.json apps/storefront/package.json
RUN npm ci

# Copy source and build (admin dashboard is bundled here)
COPY . .

# Optional. Admin defaults to same origin ("/") when unset.
ARG MEDUSA_BACKEND_URL
ENV MEDUSA_BACKEND_URL=$MEDUSA_BACKEND_URL

WORKDIR /app/apps/backend
RUN /app/node_modules/.bin/medusa build

# Run the compiled app. Modules resolve from /app/node_modules (parent dirs).
WORKDIR /app/apps/backend/.medusa/server
ENV NODE_ENV=production
EXPOSE 9000

# Migrations run on every start (idempotent). Set MEDUSA_RUN_MIGRATIONS=false to skip.
CMD ["sh", "-c", "if [ \"${MEDUSA_RUN_MIGRATIONS:-true}\" = \"true\" ]; then /app/node_modules/.bin/medusa db:migrate; fi && exec /app/node_modules/.bin/medusa start -p 9000"]

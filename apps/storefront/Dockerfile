# Next.js storefront image.
# Build context MUST be the repository root (lockfile + workspaces live there):
#   docker build -f apps/storefront/Dockerfile .

FROM node:22-bookworm-slim

WORKDIR /app

# Match packageManager in package.json
RUN npm install -g npm@11.19.1

# Install dependencies from the lockfile (cached layer)
COPY package.json package-lock.json .npmrc turbo.json ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/storefront/package.json apps/storefront/package.json
RUN npm ci

COPY . .

# NEXT_PUBLIC_* values are inlined into the client bundle at build time.
# Pass them as build arguments, and also as runtime env.
ARG NEXT_PUBLIC_MEDUSA_BACKEND_URL
ARG NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY
ARG NEXT_PUBLIC_DEFAULT_REGION
ARG NEXT_PUBLIC_BASE_URL
ARG NEXT_PUBLIC_STRIPE_KEY
ENV NEXT_PUBLIC_MEDUSA_BACKEND_URL=$NEXT_PUBLIC_MEDUSA_BACKEND_URL \
    NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=$NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY \
    NEXT_PUBLIC_DEFAULT_REGION=$NEXT_PUBLIC_DEFAULT_REGION \
    NEXT_PUBLIC_BASE_URL=$NEXT_PUBLIC_BASE_URL \
    NEXT_PUBLIC_STRIPE_KEY=$NEXT_PUBLIC_STRIPE_KEY \
    NEXT_TELEMETRY_DISABLED=1

WORKDIR /app/apps/storefront
RUN /app/node_modules/.bin/next build

ENV NODE_ENV=production
EXPOSE 8000

CMD ["/app/node_modules/.bin/next", "start", "-p", "8000"]

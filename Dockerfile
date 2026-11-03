# Stage 1: Build React + TypeScript Frontend and Express TypeScript Server
FROM node:20-alpine AS builder

WORKDIR /app

COPY package.json ./
RUN npm install

COPY tsconfig.json tsconfig.server.json vite.config.ts index.html ./
COPY src ./src
COPY server ./server

RUN npm run build

# Stage 2: Production Runtime Image (Non-root user)
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080
ENV CLOUD_RUN_REGION=us-west1

COPY package.json ./
RUN npm install --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server/data ./dist/server/data
COPY --from=builder /app/server/data ./server/data

# Run as non-root node user for container security
USER node

EXPOSE 8080

CMD ["node", "dist/server/index.js"]

FROM node:26.13.0-slim AS builder
WORKDIR /app
RUN npm install -g pnpm@10.24.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml tsconfig.json vibestack.json ./
COPY apps/app/api/package.json ./apps/app/api/
COPY apps/app/ui/package.json ./apps/app/ui/
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY apps/app/bos.app.ts ./apps/app/
COPY apps/app/api/tsconfig.json ./apps/app/api/
COPY apps/app/api/src ./apps/app/api/src
COPY apps/app/api/test ./apps/app/api/test
COPY apps/app/ui/index.html apps/app/ui/tsconfig.json apps/app/ui/vite.config.ts ./apps/app/ui/
COPY apps/app/ui/src ./apps/app/ui/src
COPY spec ./spec
COPY emulators ./emulators
COPY scripts ./scripts
RUN pnpm gen && pnpm build

FROM node:26.13.0-slim AS runtime
WORKDIR /app
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps ./apps
COPY --from=builder /app/scripts ./scripts
USER node
EXPOSE 5173
CMD ["node", "--experimental-strip-types", "apps/app/api/src/server.ts", "--host", "0.0.0.0", "--port", "5173"]

FROM node:26-slim AS builder
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@10.24.0 --activate
COPY package.json pnpm-workspace.yaml tsconfig.json ./
COPY apps ./apps
COPY scripts ./scripts
RUN pnpm install --no-frozen-lockfile && pnpm build

FROM node:26-slim AS runtime
WORKDIR /app
COPY --from=builder /app/package.json /app/pnpm-workspace.yaml ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps ./apps
COPY --from=builder /app/scripts ./scripts
USER node
EXPOSE 5173
CMD ["node", "--experimental-strip-types", "apps/app/api/src/server.ts", "--host", "0.0.0.0", "--port", "5173"]

# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY src/ ./src/
RUN npx esbuild src/index.ts \
      --bundle \
      --platform=node \
      --target=node20 \
      --outfile=dist/index.js

# Production stage
FROM node:20-alpine AS runner

WORKDIR /app

COPY --from=builder /app/dist/index.js ./dist/index.js

EXPOSE 3000

CMD ["node", "dist/index.js"]

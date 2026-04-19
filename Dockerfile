FROM node:20-alpine AS base

# 1. Aşama: Sadece bağımlılıkların yüklenmesi
FROM base AS deps
RUN apk add --no-cache libc6-compat openssl
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# 2. Aşama: Kodun kopyalanıp projenin derlenmesi
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Prisma için gerekli OpenSSL
RUN apk add --no-cache openssl

# Prisma Client'ı oluştur
RUN npx prisma generate

# Next.js build al
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

# 3. Aşama: Üretim (Production) aşaması ve container çalıştırma
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

# Prisma'nın çalışması için gerekli ssl
RUN apk add --no-cache openssl

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

EXPOSE 3000

# Docker Compose dosyasında container ayağa kalkarken db push yapıp NPM Start çağıracağız
CMD ["npm", "start"]

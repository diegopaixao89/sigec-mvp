FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* .npmrc* ./ 2>/dev/null || true
RUN npm i
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src
RUN npx prisma generate || true
EXPOSE 4000
CMD ["npm","run","dev"]

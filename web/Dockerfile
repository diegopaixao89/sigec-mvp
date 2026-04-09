FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* .npmrc* ./ 2>/dev/null || true
RUN npm i
COPY index.html ./
COPY src ./src
EXPOSE 5173
CMD ["npm","run","dev"]

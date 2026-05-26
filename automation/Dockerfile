FROM mcr.microsoft.com/playwright:v1.44.0-jammy

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Install browsers specifically inside container
RUN npx playwright install chromium

ENV NODE_ENV=production

CMD ["node", "dist/worker.js"]

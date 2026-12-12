FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV STORYBOOK_DISABLE_TELEMETRY=1
RUN npm run build && npm run coverage && node package-smoke.mjs && npm run build:storybook
FROM nginxinc/nginx-unprivileged:1.28-alpine
COPY --from=build /app/storybook-static /usr/share/nginx/html
EXPOSE 8080

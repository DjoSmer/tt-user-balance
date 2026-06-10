FROM node:22-alpine
WORKDIR /app

COPY tsconfig*.json package*.json ./
COPY src/ ./src
COPY test ./test
COPY typeorm ./typeorm

RUN npm ci
RUN npm run build

EXPOSE 3000

CMD npm run migration:run && npm run start:prod

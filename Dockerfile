# Development image — Vite dev server with HMR and the API proxy.
FROM node:lts-alpine

RUN npm install -g pnpm@latest-10

WORKDIR /app

COPY ./app ./

RUN pnpm install

EXPOSE 5173

CMD ["pnpm", "run", "dev", "--host"]

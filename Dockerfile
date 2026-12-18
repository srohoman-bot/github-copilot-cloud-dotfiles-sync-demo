FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY api ./api
COPY worker ./worker
CMD ["node", "api/server.js"]

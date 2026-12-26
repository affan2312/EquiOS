FROM node:20-bookworm-slim

WORKDIR /usr/src/app

COPY package.json ./

RUN npm install --omit=dev --no-package-lock
COPY . .
    
CMD [ "node", "index.js" ]
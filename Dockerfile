FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node package.json game.mjs server.mjs game.test.mjs ./
COPY --chown=node:node public ./public
RUN node --check public/app.js && node --test && rm game.test.mjs
USER node
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.mjs"]

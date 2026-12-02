FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node package.json game.mjs server.mjs ./
COPY --chown=node:node public ./public
USER node
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.mjs"]

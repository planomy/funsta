FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node package.json ./
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund
COPY --chown=node:node *.mjs ./
COPY --chown=node:node public ./public
RUN node --check public/app.js && node --test && rm -f *.test.mjs
USER node
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.mjs"]

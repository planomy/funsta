FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node package.json ./
RUN npm install --omit=dev --ignore-scripts --no-audit --no-fund
COPY --chown=node:node game.mjs server.mjs game.test.mjs pickle.mjs pickle.test.mjs pixel.mjs pixel.test.mjs kaboot.mjs kaboot.test.mjs quiz-library.mjs barn.mjs barn.test.mjs ./
COPY --chown=node:node public ./public
RUN node --check public/app.js && node --test && rm game.test.mjs pickle.test.mjs pixel.test.mjs kaboot.test.mjs barn.test.mjs
USER node
ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "server.mjs"]

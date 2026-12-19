FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production AUTH_DIR=/data/auth PORT=8080
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev || npm install --omit=dev
COPY src ./src
# Mount a persistent volume at /data so the WhatsApp session survives restarts.
VOLUME ["/data"]
EXPOSE 8080
USER node
CMD ["node", "src/server.mjs"]

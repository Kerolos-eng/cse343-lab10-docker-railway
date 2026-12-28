# CSE343 Lab 10 — backend image
# Base image: Node.js 22 on Alpine (small, production-ready)
ARG NODE_VERSION=22-alpine
FROM node:${NODE_VERSION}

# Run in production mode inside the container
ENV NODE_ENV=production

# Folder where the next commands run
WORKDIR /usr/src/app

# Copy dependency manifests first (better layer caching), then install
# production dependencies only
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the application code
COPY . .

# Run as the unprivileged "node" user instead of root
USER node

# Document the port the app listens on (actual publishing needs -p / Railway PORT)
EXPOSE 5000

# Default command when a container starts
CMD ["node", "server.js"]

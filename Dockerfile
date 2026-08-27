# Use official Node.js lightweight Alpine image
FROM node:18-alpine

# Set working directory inside container
WORKDIR /app

# Copy package manifest files
COPY package*.json ./

# Install production dependencies
RUN npm install --only=production

# Copy source code into container
COPY . ./

# Expose HTTP port 5000
EXPOSE 5000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Health check command
HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api/health || exit 1

# Start Node.js Express server
CMD ["node", "backend/server.js"]

# Use official Node.js LTS image
FROM node:18-alpine
# Set working directory inside container
WORKDIR /app
# Copy dependency files first (layer caching)
COPY package*.json ./
# Install only production dependencies
RUN npm install --production
# Copy rest of application code
COPY . .
# Expose the port the app runs on
EXPOSE 3000
# Health check so Docker knows when container is ready
HEALTHCHECK --interval=30s --timeout=10s --retries=3 \
CMD wget -qO- http://localhost:3000/health || exit 1
# Start the application
CMD ["node", "server.js"]
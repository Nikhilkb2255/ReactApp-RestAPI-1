# Backend Dockerfile
FROM node:18

# Set working dir inside container
WORKDIR /app

# Copy package.json and install deps first
COPY package*.json ./
RUN npm install

# Copy source code
COPY . .

# Expose the backend port
EXPOSE 5000

# Start server
CMD ["npm", "start"]

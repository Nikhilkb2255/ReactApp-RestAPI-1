# Frontend Dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

# Build the React app for production
RUN npm run build

# Serve using a simple HTTP server
RUN npm install -g serve
EXPOSE 3000
CMD ["serve", "-s", "build"]

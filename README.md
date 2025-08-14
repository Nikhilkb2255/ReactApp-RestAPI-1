# Student Marks Management System

A full-stack application for managing student marks with GraphQL backend and React frontend.

## Docker Setup

### Prerequisites
- Docker
- Docker Compose

### Quick Start

1. **Clone the repository and navigate to the project directory**
   ```bash
   cd Task_5
   ```

2. **Build and start all services**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend GraphQL: http://localhost:5000/graphql
   - MongoDB: localhost:27017

### Services

- **Frontend**: React application running on port 3000
- **Backend**: Node.js/Express GraphQL server on port 5000
- **MongoDB**: Database on port 27017

### Useful Commands

```bash
# Start services in background
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild and restart
docker-compose up --build

# Clean up volumes (removes database data)
docker-compose down -v
```

### Development

For development without Docker:
- Backend: `cd backend && npm install && npm start`
- Frontend: `cd frontend && npm install && npm start`

### Environment Variables

The application uses the following environment variables:
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `REACT_APP_API_URL`: Frontend API endpoint
- `REACT_APP_GRAPHQL_URL`: Frontend GraphQL endpoint

const express = require('express');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@apollo/server/express4');
const cors = require('cors');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const morgan = require('morgan');

const connectDB = require('./db/mongoClient');
const typeDefs = require('./graphql/schema');
const resolvers = require('./graphql/resolvers');
const authRoutes = require('./routes/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key';
const PORT = process.env.PORT || 5000;

async function startServer() {
  const app = express();
  app.use(morgan('dev'));
  app.use(cors({
    origin: ['http://localhost:3000', 'http://frontend:3000'],
    credentials: true
  }));
  app.use(bodyParser.json());

  // Connect to MongoDB
  const { db, client } = await connectDB();
  app.locals.db = db;

  // Create Apollo Server
  const server = new ApolloServer({ typeDefs, resolvers });
  await server.start();

  // Mount auth routes
  app.use('/api', authRoutes);

  // Attach Apollo middleware to /graphql
  app.use(
    '/graphql',
    express.json(),
    expressMiddleware(server, {
      context: async ({ req }) => {
        const authHeader = req.headers.authorization || '';
        const token = authHeader.split(' ')[1] || '';
        let user = null;
        if (token) {
          try {
            user = jwt.verify(token, JWT_SECRET);
          } catch (err) {
            // invalid token -> user remains null
          }
        }
        return { db, user };
      }
    })
  );

  // Simple health route
  app.get('/', (req, res) => res.send('✅ GraphQL Student Marks API running'));

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}/graphql`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server', err);
  process.exit(1);
});
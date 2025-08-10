console.log('Starting server...'); // Add this at the top

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const morgan = require('morgan'); // Add this line
const connectDB = require('./db/mongoClient');
const authRoutes = require('./routes/auth');

const app = express();
const PORT = 5000;

// Middleware
app.use(morgan('dev')); // Add this line
app.use(cors());
app.use(bodyParser.json());
app.use('/api/auth', authRoutes);

const studentRoutes = require('./routes/students');
const marksRoutes = require('./routes/marks');

app.use('/api/students', studentRoutes);
app.use('/api/marks', marksRoutes);

// Health check route
app.get('/', (req, res) => {
  res.send('✅ Student Marks API is running.');
});

// Connect DB and start server
connectDB().then(({ db }) => {
  app.locals.db = db; // make db accessible via app.locals

  app.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('❌ Failed to connect to DB:', err);
});
require('dotenv').config();
const path = require('path');
const express = require('express');
const connectDB = require('./config/db');
const createSession = require('./config/session');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const pageRoutes = require('./routes/pageRoutes');

async function start() {
  const { MONGO_URI, SESSION_SECRET, PORT = 3000 } = process.env;
  if (!MONGO_URI || !SESSION_SECRET) {
    throw new Error('Set MONGO_URI and SESSION_SECRET in the .env file.');
  }

  const connection = await connectDB(MONGO_URI);
  const app = express();

  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, 'public'))); // only CSS and browser JS
  app.use(createSession(connection));

  app.use('/api/auth', authRoutes);
  app.use('/api', userRoutes);
  app.use('/', pageRoutes);

  app.use((req, res) => res.status(404).json({ message: 'Not found.' }));
  app.use((err, req, res, next) => {
    console.error(err);
    const status = err.status || 500;
    res.status(status).json({ message: status === 500 ? 'Server error.' : 'Bad request.' });
  });

  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error(err.message);
  process.exit(1);
});

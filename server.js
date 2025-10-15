// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const passport = require('passport');
const session = require('express-session');
const cors = require('cors');
const path = require('path');
const winston = require('winston');
const jwt = require('jsonwebtoken');
const { expressjwt: jwtMiddleware } = require('express-jwt');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;

// Winston logger
const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [
    new winston.transports.Console(),
    // Add file transport in prod if needed
  ],
});

// MongoDB connection
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => logger.info('MongoDB connected'))
  .catch(err => logger.error('MongoDB error', err));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Passport config
require('./utils/passport');
app.use(session({
  secret: process.env.JWT_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }, // Set true if HTTPS
}));
app.use(passport.initialize());
app.use(passport.session());

// JWT auth middleware - protect all routes except auth and static files
const authenticateJWT = jwtMiddleware({
  secret: process.env.JWT_SECRET,
  algorithms: ['HS256'],
  getToken: req => {
    if (req.headers.authorization) {
      return req.headers.authorization.split(' ')[1];
    } else if (req.query.token) {
      return req.query.token;
    }
    return null;
  },
}).unless({
  path: [
    '/auth/github',
    '/auth/callback',
    { url: '/', methods: ['GET'] },
    { url: '/index.html', methods: ['GET'] },
    { url: '/style.css', methods: ['GET'] },
    { url: '/script.js', methods: ['GET'] },
    /\/favicon\.ico$/
  ]
});
app.use(authenticateJWT);

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/api/repos', require('./routes/repos'));
app.use('/api/backups', require('./routes/backups'));

// Error handler
app.use((err, req, res, next) => {
  logger.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// Scheduler
require('./utils/scheduler');

app.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  console.log(`Server running on http://localhost:${PORT}`);
});

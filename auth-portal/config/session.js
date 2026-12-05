const session = require('express-session');
const MongoStore = require('connect-mongo');

const ONE_HOUR = 60 * 60 * 1000;

// Session data is stored in MongoDB. The browser only holds a signed session ID.
function createSession(connection) {
  return session({
    name: 'sid',
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      client: connection.getClient(),
      collectionName: 'sessions',
      ttl: ONE_HOUR / 1000
    }),
    cookie: {
      httpOnly: true,                                // not readable by page scripts
      sameSite: 'strict',                            // not sent on cross-site requests
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      maxAge: ONE_HOUR
    }
  });
}

module.exports = createSession;

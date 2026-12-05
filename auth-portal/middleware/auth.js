const User = require('../models/User');

const isApi = (req) => req.originalUrl.startsWith('/api/');

function rejectUnauthenticated(req, res) {
  if (isApi(req)) return res.status(401).json({ message: 'Authentication required.' });
  return res.redirect('/login');
}

// Authentication: is there a valid session belonging to an existing user?
async function requireAuth(req, res, next) {
  try {
    res.set('Cache-Control', 'no-store'); // protected content is never cached
    if (!req.session || !req.session.userId) return rejectUnauthenticated(req, res);

    const user = await User.findById(req.session.userId);
    if (!user) return rejectUnauthenticated(req, res);

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

// Authorization: does the authenticated user have the required role?
// The role is read from the database on every request, so changes apply at once.
function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role === role) return next();
    if (isApi(req)) return res.status(403).json({ message: 'Access denied.' });
    return res.status(403).send('403 Forbidden: administrators only.');
  };
}

module.exports = { requireAuth, requireRole };

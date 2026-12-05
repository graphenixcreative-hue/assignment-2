const bcrypt = require('bcryptjs');
const User = require('../models/User');

const SALT_ROUNDS = 12;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Accept only strings, so objects such as {"$ne": null} never reach a query.
const asString = (value) => (typeof value === 'string' ? value : '');

exports.register = async (req, res, next) => {
  try {
    const body = req.body || {};
    const name = asString(body.name).trim();
    const email = asString(body.email).trim().toLowerCase();
    const password = asString(body.password);

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    if (name.length > 100) {
      return res.status(400).json({ message: 'Name must be 100 characters or fewer.' });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: 'Enter a valid email address.' });
    }
    // bcrypt only uses the first 72 bytes of a password.
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
      return res.status(400).json({ message: 'Password must be 8 to 72 characters.' });
    }
    if (await User.findOne({ email })) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    // The role is fixed here. Any "role" sent by the client is ignored.
    await User.create({ name, email, passwordHash, role: 'user' });

    res.status(201).json({ message: 'Registration successful. Please log in.' });
  } catch (err) {
    // The unique index catches two registrations arriving at the same moment.
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Email is already registered.' });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const body = req.body || {};
    const email = asString(body.email).trim().toLowerCase();
    const password = asString(body.password);

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+passwordHash');
    const matches = user ? await bcrypt.compare(password, user.passwordHash) : false;

    // Same message for both failures, so it does not reveal which emails exist.
    if (!matches) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    // A new session ID at login prevents session fixation.
    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.userId = String(user._id);
      req.session.save((saveErr) => {
        if (saveErr) return next(saveErr);
        res.json({ message: 'Login successful.', role: user.role });
      });
    });
  } catch (err) {
    next(err);
  }
};

exports.logout = (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('sid');
    res.json({ message: 'Logged out.' });
  });
};

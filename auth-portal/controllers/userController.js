const User = require('../models/User');

const publicFields = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt
});

// The user comes from the session, never from a URL or request body.
exports.getProfile = (req, res) => {
  res.json({ user: publicFields(req.user) });
};

exports.listUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: 1 });
    res.json({ users: users.map(publicFields) });
  } catch (err) {
    next(err);
  }
};

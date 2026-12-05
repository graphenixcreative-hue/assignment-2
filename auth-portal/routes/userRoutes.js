const express = require('express');
const users = require('../controllers/userController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, users.getProfile);
router.get('/admin/users', requireAuth, requireRole('admin'), users.listUsers);

module.exports = router;

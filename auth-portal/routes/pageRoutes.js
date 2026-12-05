const path = require('path');
const express = require('express');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();
const page = (file) => (req, res) => res.sendFile(path.join(__dirname, '..', 'views', file));

router.get('/', (req, res) => res.redirect('/login'));
router.get('/register', page('register.html'));
router.get('/login', page('login.html'));
router.get('/dashboard', requireAuth, page('dashboard.html'));
router.get('/admin', requireAuth, requireRole('admin'), page('admin.html'));

module.exports = router;

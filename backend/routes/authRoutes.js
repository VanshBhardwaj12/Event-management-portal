const express = require('express');
const router = express.Router();
const { register, login, getMe, updateMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { registerRules, loginRules, updateMeRules } = require('../middleware/validators');

router.post('/register', registerRules, register);
router.post('/login', loginRules, login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMeRules, updateMe);

module.exports = router;

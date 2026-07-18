const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { uploadImage } = require('../controllers/uploadController');

// Any authenticated user can upload (used for event banners by admins today,
// and reusable for profile avatars). Multer errors (bad type/too large) are
// forwarded to the central error handler via next(err).
router.post('/', protect, uploadLimiter, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return next(err);
    next();
  });
}, uploadImage);

module.exports = router;

const jwt = require('jsonwebtoken');

const generateToken = (id, role) => {
  if (!process.env.JWT_SECRET) {
    // Fails loudly with an actionable message instead of the cryptic
    // "secretOrPrivateKey must have a value" error from jsonwebtoken —
    // almost always means backend/.env is missing or wasn't loaded.
    throw new Error(
      'JWT_SECRET is not set. Copy backend/.env.example to backend/.env and set a real JWT_SECRET value, then restart the server.'
    );
  }
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

module.exports = generateToken;

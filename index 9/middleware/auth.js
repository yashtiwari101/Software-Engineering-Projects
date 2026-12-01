const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

function protect(req, res, next) {
  const header = req.headers.authorization;

  // 1. Token must be present and in "Bearer <token>" form
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  const token = header.split(' ')[1];

  // 2. Verify signature and expiry
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;        // { id, email, iat, exp }
    next();                    // hand over to the route handler
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
}

module.exports = { protect, JWT_SECRET };
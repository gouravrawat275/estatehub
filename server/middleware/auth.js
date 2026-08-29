const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const extractToken = (req) => {
  if (req.cookies && req.cookies.token && req.cookies.token !== 'none') {
    return req.cookies.token;
  }
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    return req.headers.authorization.split(' ')[1];
  }
  return null;
};

// Requires a valid token. Rejects with 401/403 if missing, invalid, or blocked.
const protect = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token provided', error: {} });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Not authorized, token invalid or expired', error: {} });
  }

  const user = await User.findById(decoded.id);
  if (!user) {
    return res.status(401).json({ success: false, message: 'Not authorized, user no longer exists', error: {} });
  }
  if (user.isBlocked) {
    return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact support.', error: {} });
  }

  req.user = user;
  next();
});

// Attaches req.user if a valid token is present, but never rejects the request.
// Used on public routes (e.g. property browsing) that behave slightly
// differently for a logged-in visitor (e.g. "is this in my favorites?").
const optionalAuth = asyncHandler(async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (user && !user.isBlocked) req.user = user;
  } catch (err) {
    // Invalid/expired token on an optional route is simply treated as "guest"
  }
  next();
});

// Usage: authorize('OWNER', 'ADMIN')
const authorize = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: `Role '${req.user ? req.user.role : 'guest'}' is not permitted to perform this action`,
      error: {},
    });
  }
  next();
};

module.exports = { protect, optionalAuth, authorize };

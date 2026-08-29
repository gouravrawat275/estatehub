const rateLimit = require('express-rate-limit');

// General API limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again later.', error: {} },
});

// Stricter limiter for auth endpoints (login/register/forgot-password) to slow brute force
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again in a few minutes.', error: {} },
});

// Separate limiter for the public contact form. Kept distinct from
// authLimiter deliberately: sharing one limiter across auth and contact
// meant heavy auth activity (registration, login, password reset) could
// exhaust the shared budget and start rejecting unrelated, legitimate
// contact-form submissions with 429s — found via the integration test suite.
const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many messages sent, please try again later.', error: {} },
});

// Separate limiter for property inquiries ("Contact owner"), now that these
// accept anonymous submissions too (see inquiryRoutes.js). Deliberately more
// generous than contactLimiter: a legitimate visitor might reasonably
// message several different property owners in one browsing session, which
// isn't the same usage pattern as a one-off "get in touch" contact form.
const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many inquiries sent, please try again later.', error: {} },
});

module.exports = { apiLimiter, authLimiter, contactLimiter, inquiryLimiter };

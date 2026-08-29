const express = require('express');
const { body } = require('express-validator');
const { createInquiry, getInquiries, getInquiry, updateInquiry } = require('../controllers/inquiryController');
const { protect, optionalAuth } = require('../middleware/auth');
const { inquiryLimiter } = require('../middleware/rateLimiters');
const validate = require('../middleware/validate');

const router = express.Router();

const inquiryValidation = [
  body('propertyId').notEmpty().withMessage('Property is required'),
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please provide a valid email'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
];

// Creating an inquiry ("Contact owner") is open to anonymous visitors —
// optionalAuth attaches req.user when a session exists (so logged-in
// senders still get it linked to "My Inquiries") without requiring one.
// A dedicated rate limit applies since this is now a public write endpoint.
router.post('/', inquiryLimiter, optionalAuth, inquiryValidation, validate, createInquiry);

// Viewing and managing inquiries (as sender, owner, or admin) still
// requires an account — there's no dashboard for an anonymous visitor to
// view their own inquiry from.
router.get('/', protect, getInquiries);
router.get('/:id', protect, getInquiry);
router.put('/:id', protect, updateInquiry);

module.exports = router;

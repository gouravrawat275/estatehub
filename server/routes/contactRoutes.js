const express = require('express');
const { body } = require('express-validator');
const { createContactMessage } = require('../controllers/contactController');
const { contactLimiter } = require('../middleware/rateLimiters');
const validate = require('../middleware/validate');

const router = express.Router();

const contactValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Please provide a valid email'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
];

// A dedicated limiter keeps this public, unauthenticated write endpoint
// throttled against spam without being coupled to auth-endpoint traffic.
router.post('/', contactLimiter, contactValidation, validate, createContactMessage);

module.exports = router;

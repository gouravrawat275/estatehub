const asyncHandler = require('express-async-handler');
const ContactMessage = require('../models/ContactMessage');

// @desc    Submit the general "Contact us" page form
// @route   POST /api/contact
const createContactMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const contactMessage = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ success: true, message: 'Thanks — your message has been sent!', data: { contactMessage } });
});

module.exports = { createContactMessage };

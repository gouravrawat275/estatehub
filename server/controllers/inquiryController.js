const asyncHandler = require('express-async-handler');
const Inquiry = require('../models/Inquiry');
const Property = require('../models/Property');

// @desc    Send an inquiry to a property owner (open to anonymous visitors;
//          req.user is attached only if the sender happens to be logged in)
// @route   POST /api/inquiries
const createInquiry = asyncHandler(async (req, res) => {
  const { propertyId, name, email, phone, message } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  }

  const inquiry = await Inquiry.create({
    user: req.user ? req.user._id : undefined,
    owner: property.owner,
    property: property._id,
    name,
    email,
    phone,
    message,
  });

  res.status(201).json({ success: true, message: 'Inquiry sent successfully!', data: { inquiry } });
});

// @desc    List inquiries relevant to the logged-in user (sent, received, or all for admin)
// @route   GET /api/inquiries
const getInquiries = asyncHandler(async (req, res) => {
  const query = {};
  if (req.user.role === 'USER') query.user = req.user._id;
  else if (req.user.role === 'OWNER') query.owner = req.user._id;
  // ADMIN sees every inquiry

  const inquiries = await Inquiry.find(query)
    .populate('property', 'title images city price')
    .populate('owner', 'name email')
    .populate('user', 'name email')
    .sort({ createdAt: -1 });

  res.status(200).json({ success: true, message: 'Inquiries fetched successfully', data: { inquiries } });
});

const getInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id)
    .populate('property', 'title images city price')
    .populate('owner', 'name email')
    .populate('user', 'name email');

  if (!inquiry) {
    return res.status(404).json({ success: false, message: 'Inquiry not found', error: {} });
  }

  const isOwner = inquiry.owner && inquiry.owner._id.toString() === req.user._id.toString();
  const isSender = inquiry.user && inquiry.user._id.toString() === req.user._id.toString();

  if (!isOwner && !isSender && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Not authorized to view this inquiry', error: {} });
  }

  res.status(200).json({ success: true, message: 'Inquiry fetched successfully', data: { inquiry } });
});

// @desc    Owner updates inquiry status (New/Contacted/Closed)
// @route   PUT /api/inquiries/:id
const updateInquiry = asyncHandler(async (req, res) => {
  const inquiry = await Inquiry.findById(req.params.id);
  if (!inquiry) {
    return res.status(404).json({ success: false, message: 'Inquiry not found', error: {} });
  }

  if (inquiry.owner.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'Not authorized to update this inquiry', error: {} });
  }

  const { status } = req.body;
  if (status && ['New', 'Contacted', 'Closed'].includes(status)) {
    inquiry.status = status;
  }
  await inquiry.save();

  res.status(200).json({ success: true, message: 'Inquiry status updated', data: { inquiry } });
});

module.exports = { createInquiry, getInquiries, getInquiry, updateInquiry };

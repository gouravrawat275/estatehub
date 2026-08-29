const asyncHandler = require('express-async-handler');
const User = require('../models/User');

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Profile fetched successfully', data: { user: req.user.toSafeObject() } });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone } = req.body;
  const user = await User.findById(req.user._id);

  if (name) user.name = name;
  if (phone) user.phone = phone;

  await user.save();

  res.status(200).json({ success: true, message: 'Profile updated successfully', data: { user: user.toSafeObject() } });
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file was provided', error: {} });
  }

  const user = await User.findById(req.user._id);
  user.avatar = `/uploads/${req.file.filename}`;
  await user.save();

  res.status(200).json({ success: true, message: 'Avatar updated successfully', data: { user: user.toSafeObject() } });
});

module.exports = { getProfile, updateProfile, updateAvatar };

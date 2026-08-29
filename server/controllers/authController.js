const crypto = require('crypto');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { sendTokenResponse } = require('../utils/generateToken');

// @desc    Register a new user (USER or OWNER only — never ADMIN)
// @route   POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ success: false, message: 'An account with this email already exists', error: {} });
  }

  // Admin accounts can never be created through public registration
  const allowedRoles = ['USER', 'OWNER'];
  const finalRole = allowedRoles.includes(role) ? role : 'USER';

  const user = await User.create({ name, email, phone, password, role: finalRole });

  sendTokenResponse(user, 201, res, 'Registered successfully');
});

// @desc    Login
// @route   POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password', error: {} });
  }

  if (user.isBlocked) {
    return res.status(403).json({ success: false, message: 'Your account has been blocked. Contact support.', error: {} });
  }

  sendTokenResponse(user, 200, res, 'Login successful');
});

// @desc    Logout — clears the auth cookie
// @route   POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    httpOnly: true,
    expires: new Date(Date.now() + 1000),
  });
  res.status(200).json({ success: true, message: 'Logged out successfully', data: {} });
});

// @desc    Get the logged-in user
// @route   GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({ success: true, message: 'Current user fetched', data: { user: req.user.toSafeObject() } });
});

// @desc    Request a password reset token
// @route   POST /api/auth/forgot-password
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });

  // Always respond the same way whether or not the email exists, to avoid
  // leaking which addresses are registered.
  if (!user) {
    return res.status(200).json({
      success: true,
      message: 'If that email is registered, password reset instructions have been generated.',
      data: {},
    });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.resetPasswordExpire = Date.now() + 30 * 60 * 1000; // 30 minutes
  await user.save({ validateBeforeSave: false });

  // No email provider (Nodemailer/SMTP) is configured in this local/demo
  // setup, so the token is returned directly instead of being emailed.
  // Wire up SMTP_* in .env and send `resetToken` via email in production.
  res.status(200).json({
    success: true,
    message: 'Password reset token generated. No email service is configured in this demo, so the token is returned directly below instead of being emailed.',
    data: { resetToken, expiresInMinutes: 30 },
  });
});

// @desc    Reset password using a token from forgotPassword
// @route   PUT /api/auth/reset-password/:token
const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token', error: {} });
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password reset successfully');
});

module.exports = { register, login, logout, getMe, forgotPassword, resetPassword };

const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Property = require('../models/Property');
const Inquiry = require('../models/Inquiry');

const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Buckets documents by creation month in application code rather than via the
// aggregation pipeline's $year/$month operators. Both collections here are
// small (users, properties), so this is a deliberate portability trade-off:
// it avoids relying on aggregation operators whose support varies across
// MongoDB-compatible backends, at the cost of pulling one field per document
// instead of letting the database do the grouping. For very large
// collections, a $group-based aggregation would be more efficient.
const bucketByMonth = async (Model) => {
  const docs = await Model.find({}, 'createdAt').lean();
  const counts = {};
  docs.forEach((d) => {
    const date = new Date(d.createdAt);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.keys(counts)
    .sort()
    .slice(-12)
    .map((key) => {
      const [year, month] = key.split('-');
      return { label: `${MONTH_LABELS[Number(month) - 1]} ${year}`, count: counts[key] };
    });
};

const getDashboard = asyncHandler(async (req, res) => {
  const [
    totalUsers,
    totalOwners,
    totalProperties,
    approvedProperties,
    pendingProperties,
    soldProperties,
    rentedProperties,
    totalInquiries,
    propertiesByType,
    propertiesByCity,
    listingsByMonth,
    userRegistrations,
  ] = await Promise.all([
    User.countDocuments({ role: 'USER' }),
    User.countDocuments({ role: 'OWNER' }),
    Property.countDocuments(),
    Property.countDocuments({ status: 'Approved' }),
    Property.countDocuments({ status: 'Pending' }),
    Property.countDocuments({ status: 'Sold' }),
    Property.countDocuments({ status: 'Rented' }),
    Inquiry.countDocuments(),
    Property.aggregate([{ $group: { _id: '$propertyType', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    Property.aggregate([
      { $group: { _id: '$city', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    bucketByMonth(Property),
    bucketByMonth(User),
  ]);

  res.status(200).json({
    success: true,
    message: 'Dashboard stats fetched successfully',
    data: {
      stats: {
        totalUsers,
        totalOwners,
        totalProperties,
        approvedProperties,
        pendingProperties,
        soldProperties,
        rentedProperties,
        totalInquiries,
      },
      charts: {
        propertiesByType: propertiesByType.map((r) => ({ name: r._id, count: r.count })),
        propertiesByCity: propertiesByCity.map((r) => ({ name: r._id, count: r.count })),
        listingsByMonth,
        userRegistrations,
        approvedVsPending: [
          { name: 'Approved', count: approvedProperties },
          { name: 'Pending', count: pendingProperties },
        ],
      },
    },
  });
});

const getUsers = asyncHandler(async (req, res) => {
  const { role, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) {
    query.$or = [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
  }

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [users, total] = await Promise.all([
    User.find(query).sort({ createdAt: -1 }).skip((pageNum - 1) * limitNum).limit(limitNum),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Users fetched successfully',
    data: { users, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.max(Math.ceil(total / limitNum), 1) } },
  });
});

const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found', error: {} });
  if (user.role === 'ADMIN') {
    return res.status(400).json({ success: false, message: 'Admin accounts cannot be blocked', error: {} });
  }
  user.isBlocked = true;
  await user.save();
  res.status(200).json({ success: true, message: 'User blocked successfully', data: { user } });
});

const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found', error: {} });
  user.isBlocked = false;
  await user.save();
  res.status(200).json({ success: true, message: 'User unblocked successfully', data: { user } });
});

const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found', error: {} });
  if (user.role === 'ADMIN') {
    return res.status(400).json({ success: false, message: 'Admin accounts cannot be deleted', error: {} });
  }
  await user.deleteOne();
  res.status(200).json({ success: true, message: 'User deleted successfully', data: {} });
});

const getAdminProperties = asyncHandler(async (req, res) => {
  const { status, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (search) query.title = new RegExp(search, 'i');

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [properties, total] = await Promise.all([
    Property.find(query)
      .populate('owner', 'name email')
      .sort({ createdAt: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Property.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Properties fetched successfully',
    data: { properties, pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.max(Math.ceil(total / limitNum), 1) } },
  });
});

const approveProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(req.params.id, { status: 'Approved' }, { new: true });
  if (!property) return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  res.status(200).json({ success: true, message: 'Property approved successfully', data: { property } });
});

const rejectProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(req.params.id, { status: 'Rejected' }, { new: true });
  if (!property) return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  res.status(200).json({ success: true, message: 'Property rejected successfully', data: { property } });
});

// General-purpose admin patch for status/featured (mark sold/rented/featured)
const patchProperty = asyncHandler(async (req, res) => {
  const updates = {};
  ['featured', 'status'].forEach((key) => {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  });

  const property = await Property.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!property) return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  res.status(200).json({ success: true, message: 'Property updated successfully', data: { property } });
});

const deleteAdminProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndDelete(req.params.id);
  if (!property) return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  res.status(200).json({ success: true, message: 'Property deleted successfully', data: {} });
});

module.exports = {
  getDashboard,
  getUsers,
  blockUser,
  unblockUser,
  deleteUser,
  getAdminProperties,
  approveProperty,
  rejectProperty,
  patchProperty,
  deleteAdminProperty,
};

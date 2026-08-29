const asyncHandler = require('express-async-handler');
const Property = require('../models/Property');
const Favorite = require('../models/Favorite');

const parseAmenities = (raw, fallback = []) => {
  if (raw === undefined) return fallback;
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    // allow a plain comma separated string as a fallback
    return typeof raw === 'string' && raw.length ? raw.split(',').map((a) => a.trim()) : fallback;
  }
};

// @desc    List properties with search, filters, sort & pagination
// @route   GET /api/properties?search=&city=&type=&minPrice=&maxPrice=&page=&limit=&sort=
const getProperties = asyncHandler(async (req, res) => {
  const {
    search,
    city,
    state,
    propertyType,
    listingType,
    minPrice,
    maxPrice,
    bedrooms,
    bathrooms,
    minArea,
    maxArea,
    amenities,
    sort,
    page = 1,
    limit = 12,
    owner,
    status,
    featured,
  } = req.query;

  const query = {};

  if (owner === 'me') {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token provided', error: {} });
    }
    query.owner = req.user._id;
    if (status) query.status = status;
  } else {
    // Public browsing only ever shows approved, live listings
    query.status = 'Approved';
  }

  if (search) {
    const searchRegex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [
      { title: searchRegex },
      { description: searchRegex },
      { city: searchRegex },
      { address: searchRegex },
    ];
  }
  if (city) query.city = new RegExp(`^${city}$`, 'i');
  if (state) query.state = new RegExp(`^${state}$`, 'i');
  if (propertyType) query.propertyType = propertyType;
  if (listingType) query.listingType = listingType;
  if (bedrooms) query.bedrooms = { $gte: Number(bedrooms) };
  if (bathrooms) query.bathrooms = { $gte: Number(bathrooms) };
  if (featured !== undefined) query.featured = featured === 'true';

  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  if (minArea || maxArea) {
    query.area = {};
    if (minArea) query.area.$gte = Number(minArea);
    if (maxArea) query.area.$lte = Number(maxArea);
  }

  if (amenities) {
    const list = Array.isArray(amenities) ? amenities : amenities.split(',');
    query.amenities = { $all: list };
  }

  let sortOption = { createdAt: -1 };
  if (sort === 'price-asc') sortOption = { price: 1 };
  else if (sort === 'price-desc') sortOption = { price: -1 };
  else if (sort === 'popular') sortOption = { views: -1 };
  else if (sort === 'newest') sortOption = { createdAt: -1 };

  const pageNum = Math.max(Number(page) || 1, 1);
  const limitNum = Math.min(Math.max(Number(limit) || 12, 1), 50);
  const skip = (pageNum - 1) * limitNum;

  const [properties, total] = await Promise.all([
    Property.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .populate('owner', 'name email phone avatar createdAt'),
    Property.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    message: 'Properties fetched successfully',
    data: {
      properties,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(Math.ceil(total / limitNum), 1),
      },
    },
  });
});

// @desc    Get a single property, increments view count
// @route   GET /api/properties/:id
const getProperty = asyncHandler(async (req, res) => {
  const property = await Property.findByIdAndUpdate(
    req.params.id,
    { $inc: { views: 1 } },
    { new: true }
  ).populate('owner', 'name email phone avatar createdAt');

  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  }

  let isFavorited = false;
  if (req.user) {
    isFavorited = !!(await Favorite.findOne({ user: req.user._id, property: property._id }));
  }

  res.status(200).json({ success: true, message: 'Property fetched successfully', data: { property, isFavorited } });
});

// @desc    Create a property (OWNER/ADMIN). Starts life as "Pending".
// @route   POST /api/properties
const createProperty = asyncHandler(async (req, res) => {
  const images = (req.files || []).map((f) => `/uploads/${f.filename}`);

  if (images.length === 0) {
    return res.status(422).json({ success: false, message: 'At least one property image is required', error: {} });
  }

  const property = await Property.create({
    ...req.body,
    amenities: parseAmenities(req.body.amenities),
    images,
    owner: req.user._id,
    status: 'Pending',
  });

  res
    .status(201)
    .json({ success: true, message: 'Property created successfully and is pending admin approval', data: { property } });
});

// @desc    Update a property. Owner can only edit their own; Admin can edit any.
// @route   PUT /api/properties/:id
const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  }

  const isOwner = property.owner.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'You are not authorized to edit this property', error: {} });
  }

  const newImages = (req.files || []).map((f) => `/uploads/${f.filename}`);

  let keepImages = property.images;
  if (req.body.existingImages !== undefined) {
    try {
      keepImages = JSON.parse(req.body.existingImages);
    } catch {
      keepImages = property.images;
    }
  }

  const updatableFields = [
    'title', 'description', 'price', 'propertyType', 'listingType', 'bedrooms', 'bathrooms',
    'area', 'areaUnit', 'address', 'city', 'state', 'country', 'pincode', 'latitude', 'longitude',
  ];
  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) property[field] = req.body[field];
  });

  property.amenities = parseAmenities(req.body.amenities, property.amenities);
  property.images = [...keepImages, ...newImages];

  // A non-admin edit sends the listing back for re-approval
  if (req.user.role !== 'ADMIN') {
    property.status = 'Pending';
  }

  await property.save();

  res.status(200).json({ success: true, message: 'Property updated successfully', data: { property } });
});

// @desc    Delete a property. Owner can only delete their own; Admin can delete any.
// @route   DELETE /api/properties/:id
const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  }

  const isOwner = property.owner.toString() === req.user._id.toString();
  if (!isOwner && req.user.role !== 'ADMIN') {
    return res.status(403).json({ success: false, message: 'You are not authorized to delete this property', error: {} });
  }

  await property.deleteOne();
  await Favorite.deleteMany({ property: property._id });

  res.status(200).json({ success: true, message: 'Property deleted successfully', data: {} });
});

module.exports = { getProperties, getProperty, createProperty, updateProperty, deleteProperty };

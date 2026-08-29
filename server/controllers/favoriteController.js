const asyncHandler = require('express-async-handler');
const Favorite = require('../models/Favorite');
const Property = require('../models/Property');

const getFavorites = asyncHandler(async (req, res) => {
  const favorites = await Favorite.find({ user: req.user._id })
    .populate({ path: 'property', populate: { path: 'owner', select: 'name avatar' } })
    .sort({ createdAt: -1 });

  // A favorited property may have been deleted since — filter those out safely
  res.status(200).json({
    success: true,
    message: 'Favorites fetched successfully',
    data: { favorites: favorites.filter((f) => f.property) },
  });
});

const addFavorite = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.params.propertyId);
  if (!property) {
    return res.status(404).json({ success: false, message: 'Property not found', error: {} });
  }

  const existing = await Favorite.findOne({ user: req.user._id, property: req.params.propertyId });
  if (existing) {
    return res.status(409).json({ success: false, message: 'This property is already in your favorites', error: {} });
  }

  const favorite = await Favorite.create({ user: req.user._id, property: req.params.propertyId });

  res.status(201).json({ success: true, message: 'Added to favorites', data: { favorite } });
});

const removeFavorite = asyncHandler(async (req, res) => {
  const favorite = await Favorite.findOneAndDelete({ user: req.user._id, property: req.params.propertyId });
  if (!favorite) {
    return res.status(404).json({ success: false, message: 'Favorite not found', error: {} });
  }
  res.status(200).json({ success: true, message: 'Removed from favorites', data: {} });
});

module.exports = { getFavorites, addFavorite, removeFavorite };

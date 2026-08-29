const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    price: {
      type: Number,
      required: [true, 'Price is required'],
      min: [1, 'Price must be a positive number'],
    },
    propertyType: {
      type: String,
      enum: ['Apartment', 'Villa', 'House', 'Plot', 'Office', 'Shop', 'Warehouse'],
      required: [true, 'Property type is required'],
    },
    listingType: {
      type: String,
      enum: ['For Sale', 'For Rent'],
      required: [true, 'Listing type is required'],
    },
    bedrooms: { type: Number, default: 0, min: [0, 'Bedrooms cannot be negative'] },
    bathrooms: { type: Number, default: 0, min: [0, 'Bathrooms cannot be negative'] },
    area: {
      type: Number,
      required: [true, 'Area is required'],
      min: [1, 'Area must be a positive number'],
    },
    areaUnit: { type: String, enum: ['sqft', 'sqm', 'acre'], default: 'sqft' },
    address: { type: String, required: [true, 'Address is required'] },
    city: { type: String, required: [true, 'City is required'], trim: true },
    state: { type: String, required: [true, 'State is required'], trim: true },
    country: { type: String, default: 'India' },
    pincode: { type: String, trim: true },
    latitude: { type: Number },
    longitude: { type: Number },
    amenities: [{ type: String }],
    images: {
      type: [String],
      validate: {
        validator: (arr) => arr.length > 0,
        message: 'At least one property image is required',
      },
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected', 'Sold', 'Rented'],
      default: 'Pending',
    },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

propertySchema.index({ city: 1 });
propertySchema.index({ state: 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ listingType: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ owner: 1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ status: 1 });

module.exports = mongoose.model('Property', propertySchema);

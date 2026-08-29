const express = require('express');
const { body } = require('express-validator');
const {
  getProperties, getProperty, createProperty, updateProperty, deleteProperty,
} = require('../controllers/propertyController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');

const router = express.Router();

const propertyValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isFloat({ gt: 0 }).withMessage('Price must be a positive number'),
  body('bedrooms').optional().isInt({ min: 0 }).withMessage('Bedrooms cannot be negative'),
  body('bathrooms').optional().isInt({ min: 0 }).withMessage('Bathrooms cannot be negative'),
  body('area').isFloat({ gt: 0 }).withMessage('Area must be a positive number'),
  body('city').trim().notEmpty().withMessage('City is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('propertyType')
    .isIn(['Apartment', 'Villa', 'House', 'Plot', 'Office', 'Shop', 'Warehouse'])
    .withMessage('Invalid property type'),
  body('listingType').isIn(['For Sale', 'For Rent']).withMessage('Invalid listing type'),
];

// Public browsing (optionalAuth lets us know if a logged-in visitor has
// favorited a property, and lets owners fetch `?owner=me`)
router.get('/', optionalAuth, getProperties);
router.get('/:id', optionalAuth, getProperty);

// Writes require OWNER or ADMIN, with ownership enforced in the controller
router.post('/', protect, authorize('OWNER', 'ADMIN'), upload.array('images', 10), propertyValidation, validate, createProperty);
router.put('/:id', protect, authorize('OWNER', 'ADMIN'), upload.array('images', 10), updateProperty);
router.delete('/:id', protect, authorize('OWNER', 'ADMIN'), deleteProperty);

module.exports = router;

const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');

const getCategories = asyncHandler(async (req, res) => {
  const filter = req.user && req.user.role === 'ADMIN' ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });
  res.status(200).json({ success: true, message: 'Categories fetched successfully', data: { categories } });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json({ success: true, message: 'Category created successfully', data: { category } });
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found', error: {} });
  }
  res.status(200).json({ success: true, message: 'Category updated successfully', data: { category } });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) {
    return res.status(404).json({ success: false, message: 'Category not found', error: {} });
  }
  res.status(200).json({ success: true, message: 'Category deleted successfully', data: {} });
});

module.exports = { getCategories, createCategory, updateCategory, deleteCategory };

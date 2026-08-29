const express = require('express');
const {
  getDashboard, getUsers, blockUser, unblockUser, deleteUser,
  getAdminProperties, approveProperty, rejectProperty, patchProperty, deleteAdminProperty,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Every route below requires a valid ADMIN session
router.use(protect, authorize('ADMIN'));

router.get('/dashboard', getDashboard);

router.get('/users', getUsers);
router.put('/users/:id/block', blockUser);
router.put('/users/:id/unblock', unblockUser);
router.delete('/users/:id', deleteUser);

router.get('/properties', getAdminProperties);
router.put('/properties/:id/approve', approveProperty);
router.put('/properties/:id/reject', rejectProperty);
router.put('/properties/:id', patchProperty);
router.delete('/properties/:id', deleteAdminProperty);

module.exports = router;

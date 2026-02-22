const express = require('express');
const router = express.Router();
const { getUserById, updateUser, removeAvatar, deleteUser, getAllUsers } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const authorize = require('../middleware/role');
const upload = require('../middleware/upload');

router.get('/', protect, authorize('admin'), getAllUsers);
router.get('/:id', getUserById);
router.put('/:id', protect, upload.single('profileImage'), updateUser);
router.delete('/:id/avatar', protect, removeAvatar);
router.delete('/:id', protect, deleteUser);

module.exports = router;

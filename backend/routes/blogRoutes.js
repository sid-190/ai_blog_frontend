const express = require('express');
const router = express.Router();
const {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike,
  trackView,
  getUserBlogs,
} = require('../controllers/blogController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', getBlogs);
router.get('/my-blogs', protect, getUserBlogs);
router.get('/:id', optionalAuth, getBlogById);
router.post('/', protect, upload.single('coverImage'), createBlog);
router.put('/like/:id', protect, toggleLike);
router.put('/view/:id', trackView);
router.put('/:id', protect, upload.single('coverImage'), updateBlog);
router.delete('/:id', protect, deleteBlog);

module.exports = router;

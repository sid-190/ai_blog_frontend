const User = require('../models/User');
const Blog = require('../models/Blog');
const { cloudinary } = require('../config/cloudinary');

exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const blogs = await Blog.find({ author: user._id, isPublished: true })
      .select('title coverImage category createdAt likes')
      .populate('category', 'name')
      .sort('-createdAt')
      .limit(10);

    res.json({ success: true, user, blogs });
  } catch (error) {
    next(error);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const { name, bio } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (bio !== undefined) updateData.bio = bio;

    if (req.file) {
      const existing = await User.findById(req.params.id).select('profileImagePublicId');
      if (existing?.profileImagePublicId) {
        await cloudinary.uploader.destroy(existing.profileImagePublicId);
      }
      updateData.profileImage = req.file.path;
      updateData.profileImagePublicId = req.file.filename;
    }

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.json({ success: true, message: 'Profile updated', user });
  } catch (error) {
    next(error);
  }
};

exports.removeAvatar = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const user = await User.findById(req.params.id).select('profileImagePublicId');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (user.profileImagePublicId) {
      await cloudinary.uploader.destroy(user.profileImagePublicId);
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { profileImage: '', profileImagePublicId: '' },
      { new: true }
    ).select('-password');

    res.json({ success: true, message: 'Profile photo removed', user: updated });
  } catch (error) {
    next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.user._id.toString() !== req.params.id && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
    res.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort('-createdAt');
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    next(error);
  }
};

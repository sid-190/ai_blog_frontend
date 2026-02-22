const Blog = require('../models/Blog');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const { cloudinary } = require('../config/cloudinary');
const APIFeatures = require('../utils/apiFeatures');
const xss = require('xss');

exports.getBlogs = async (req, res, next) => {
  try {
    const resultsPerPage = 9;
    const totalBlogs = await Blog.countDocuments({ isPublished: true });

    const features = new APIFeatures(
      Blog.find({ isPublished: true })
        .populate('author', 'name profileImage')
        .populate('category', 'name slug'),
      req.query
    )
      .search()
      .filter()
      .sort()
      .paginate(resultsPerPage);

    const blogs = await features.query;
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || resultsPerPage;

    res.json({
      success: true,
      count: blogs.length,
      total: totalBlogs,
      page,
      pages: Math.ceil(totalBlogs / limit),
      blogs,
    });
  } catch (error) {
    next(error);
  }
};

exports.getBlogById = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id)
      .populate('author', 'name profileImage bio')
      .populate('category', 'name slug')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'name profileImage' },
        options: { sort: { createdAt: -1 } },
      });

    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    res.json({ success: true, blog });
  } catch (error) {
    next(error);
  }
};

exports.createBlog = async (req, res, next) => {
  try {
    const { title, content, category, tags } = req.body;

    const sanitizedContent = xss(content);

    const blogData = {
      title,
      content: sanitizedContent,
      category,
      tags: tags ? JSON.parse(tags) : [],
      author: req.user._id,
    };

    if (req.file) {
      blogData.coverImage = req.file.path;
      blogData.coverImagePublicId = req.file.filename;
    }

    const blog = await Blog.create(blogData);
    await blog.populate('author', 'name profileImage');
    await blog.populate('category', 'name slug');

    res.status(201).json({ success: true, message: 'Blog created', blog });
  } catch (error) {
    next(error);
  }
};

exports.updateBlog = async (req, res, next) => {
  try {
    let blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this blog' });
    }

    const { title, content, category, tags } = req.body;
    if (title) blog.title = title;
    if (content) blog.content = xss(content);
    if (category) blog.category = category;
    if (tags) blog.tags = JSON.parse(tags);

    if (req.file) {
      if (blog.coverImagePublicId) {
        await cloudinary.uploader.destroy(blog.coverImagePublicId);
      }
      blog.coverImage = req.file.path;
      blog.coverImagePublicId = req.file.filename;
    }

    const updatedBlog = await blog.save();
    await updatedBlog.populate('author', 'name profileImage');
    await updatedBlog.populate('category', 'name slug');

    res.json({ success: true, message: 'Blog updated', blog: updatedBlog });
  } catch (error) {
    next(error);
  }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    if (blog.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this blog' });
    }

    if (blog.coverImagePublicId) {
      await cloudinary.uploader.destroy(blog.coverImagePublicId);
    }

    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();

    res.json({ success: true, message: 'Blog deleted' });
  } catch (error) {
    next(error);
  }
};

exports.toggleLike = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ success: false, message: 'Blog not found' });

    const userId = req.user._id.toString();
    const likeIndex = blog.likes.findIndex((id) => id.toString() === userId);

    const isLiking = likeIndex === -1;
    if (isLiking) {
      blog.likes.push(req.user._id);
    } else {
      blog.likes.splice(likeIndex, 1);
    }

    await blog.save({ validateBeforeSave: false });

    // Create notification only when liking (not unliking) and not liking own blog
    if (isLiking && blog.author.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: blog.author,
        sender: req.user._id,
        type: 'like',
        blog: blog._id,
        message: `liked your blog "${blog.title.substring(0, 60)}${blog.title.length > 60 ? '...' : ''}"`,
      });
    }

    res.json({
      success: true,
      liked: isLiking,
      likesCount: blog.likes.length,
      likes: blog.likes,
    });
  } catch (error) {
    next(error);
  }
};

exports.trackView = async (req, res, next) => {
  try {
    await Blog.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
};

exports.getUserBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ author: req.user._id })
      .populate('category', 'name')
      .sort('-createdAt');
    res.json({ success: true, count: blogs.length, blogs });
  } catch (error) {
    next(error);
  }
};

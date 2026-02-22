import { useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { fetchBlogById, toggleLike, deleteBlog, clearCurrentBlog } from '../store/slices/blogSlice';
import CommentSection from '../components/CommentSection';
import LoadingSpinner from '../components/LoadingSpinner';

const BlogDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentBlog: blog, loading, error } = useSelector((state) => state.blog);
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const viewedId = useRef(null);

  useEffect(() => {
    dispatch(fetchBlogById(id));
    window.scrollTo(0, 0);

    // Only count a view once per blog ID, even in React StrictMode (which mounts twice in dev)
    if (viewedId.current !== id) {
      viewedId.current = id;
      fetch(`${import.meta.env.VITE_API_URL || '/api'}/blogs/view/${id}`, { method: 'PUT' });
    }

    return () => dispatch(clearCurrentBlog());
  }, [id, dispatch]);

  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to like posts');
      return;
    }
    await dispatch(toggleLike(id));
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this blog?')) return;
    const result = await dispatch(deleteBlog(id));
    if (deleteBlog.fulfilled.match(result)) {
      toast.success('Blog deleted');
      navigate('/');
    } else {
      toast.error('Failed to delete blog');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-500 text-xl mb-4">{error}</p>
        <Link to="/" className="btn-primary">Back to Home</Link>
      </div>
    </div>
  );
  if (!blog) return null;

  const isAuthor = user?._id === blog.author?._id;
  const isAdmin = user?.role === 'admin';
  const isLiked = blog.likes?.some((id) => {
    const likeId = id?.toString ? id.toString() : id;
    return likeId === user?._id;
  });
  const defaultImage = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=1200&auto=format&fit=crop';

  return (
    <article className="min-h-screen bg-white">
      {/* Cover Image */}
      <div className="w-full h-64 md:h-96 overflow-hidden">
        <img
          src={blog.coverImage || defaultImage}
          alt={blog.title}
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = defaultImage; }}
        />
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Category + Tags */}
        <div className="flex flex-wrap gap-2 mb-4">
          {blog.category && (
            <span className="badge bg-primary-50 text-primary-700">{blog.category.name}</span>
          )}
          {blog.tags?.map((tag) => (
            <span key={tag} className="badge bg-gray-100 text-gray-600">#{tag}</span>
          ))}
        </div>

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-6">{blog.title}</h1>

        {/* Author + Meta */}
        <div className="flex items-center justify-between flex-wrap gap-4 pb-6 mb-8 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {blog.author?.profileImage ? (
              <img src={blog.author.profileImage} alt={blog.author.name} className="w-11 h-11 rounded-full object-cover" />
            ) : (
              <div className="w-11 h-11 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                {blog.author?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <div>
              <p className="font-semibold text-gray-900">{blog.author?.name}</p>
              <p className="text-sm text-gray-500">
                {blog.createdAt ? format(new Date(blog.createdAt), 'MMMM d, yyyy') : ''}
                {` · ${Number.isFinite(blog.views) ? blog.views : 0} views`}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleLike}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-colors ${
                isLiked ? 'bg-red-50 border-red-300 text-red-600' : 'border-gray-300 text-gray-600 hover:border-red-300 hover:text-red-600'
              }`}
            >
              <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-sm font-medium">{blog.likes?.length || 0}</span>
            </button>

            {(isAuthor || isAdmin) && (
              <div className="flex gap-2">
                {isAuthor && (
                  <Link to={`/edit/${blog._id}`} className="btn-secondary text-sm py-1.5">Edit</Link>
                )}
                <button onClick={handleDelete} className="btn-danger text-sm py-1.5">Delete</button>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div
          className="prose prose-lg max-w-none text-gray-800 leading-relaxed"
          dangerouslySetInnerHTML={{ __html: blog.content }}
        />

        {/* Comments */}
        <CommentSection blogId={blog._id} comments={blog.comments || []} />
      </div>
    </article>
  );
};

export default BlogDetails;

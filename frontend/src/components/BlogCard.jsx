import { Link } from 'react-router-dom';
import { format } from 'date-fns';

const BlogCard = ({ blog }) => {
  const defaultImage = 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&auto=format&fit=crop';

  return (
    <article className="card group flex flex-col">
      <Link to={`/blog/${blog._id}`} className="block overflow-hidden">
        <img
          src={blog.coverImage || defaultImage}
          alt={blog.title}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={(e) => { e.target.src = defaultImage; }}
        />
      </Link>
      <div className="p-5 flex flex-col flex-1">
        {/* Category */}
        {blog.category && (
          <span className="badge bg-primary-50 text-primary-700 mb-3 self-start">
            {blog.category.name}
          </span>
        )}

        {/* Title */}
        <Link to={`/blog/${blog._id}`}>
          <h2 className="text-lg font-bold text-gray-900 leading-snug mb-2 group-hover:text-primary-600 transition-colors line-clamp-2">
            {blog.title}
          </h2>
        </Link>

        {/* Tags */}
        {blog.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {blog.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="badge bg-gray-100 text-gray-600">#{tag}</span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {blog.author?.profileImage ? (
              <img src={blog.author.profileImage} alt={blog.author?.name} className="w-7 h-7 rounded-full object-cover" />
            ) : (
              <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-semibold">
                {blog.author?.name?.[0]?.toUpperCase()}
              </div>
            )}
            <span className="text-sm text-gray-600">{blog.author?.name}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
              </svg>
              {blog.likes?.length || 0}
            </span>
            <span>{blog.createdAt ? format(new Date(blog.createdAt), 'MMM d') : ''}</span>
          </div>
        </div>
      </div>
    </article>
  );
};

export default BlogCard;

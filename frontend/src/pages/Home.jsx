import { useEffect, useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { fetchCategories } from '../store/slices/categorySlice';
import { fetchBlogs } from '../store/slices/blogSlice';
import useBlogs from '../hooks/useBlogs';
import BlogCard from '../components/BlogCard';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import CategoryFilter from '../components/CategoryFilter';
import LoadingSpinner from '../components/LoadingSpinner';

const Home = () => {
  const dispatch = useDispatch();
  const { blogs, loading, error, pages, page } = useBlogs();
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const loadBlogs = useCallback(() => {
    const params = { page: currentPage, limit: 9 };
    if (keyword) params.keyword = keyword;
    if (category) params.category = category;
    dispatch(fetchBlogs(params));
  }, [dispatch, currentPage, keyword, category]);

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

  useEffect(() => {
    loadBlogs();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [loadBlogs]);

  const handleSearch = (kw) => {
    setKeyword(kw);
    setCurrentPage(1);
  };

  const handleCategoryChange = (cat) => {
    setCategory(cat);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-primary-500 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight">
            Ideas Worth Sharing
          </h1>
          <p className="text-primary-100 text-lg md:text-xl mb-8 max-w-2xl mx-auto">
            Discover insightful stories, tutorials, and perspectives from writers around the world.
          </p>
          <div className="max-w-xl mx-auto">
            <SearchBar onSearch={handleSearch} initialValue={keyword} />
          </div>
        </div>
      </section>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="mb-8">
          <CategoryFilter selectedCategory={category} onCategoryChange={handleCategoryChange} />
        </div>

        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            {keyword ? `Results for "${keyword}"` : category ? 'Filtered Blogs' : 'Latest Blogs'}
          </h2>
          {(keyword || category) && (
            <button
              onClick={() => { setKeyword(''); setCategory(''); setCurrentPage(1); }}
              className="text-sm text-primary-600 hover:underline"
            >
              Clear filters
            </button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <div className="text-center py-16 text-red-500">{error}</div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-16">
            <svg className="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-gray-500 text-lg">No blogs found</p>
            <p className="text-gray-400 text-sm mt-1">Try a different search or category</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
            <Pagination page={currentPage} pages={pages} onPageChange={setCurrentPage} />
          </>
        )}
      </main>
    </div>
  );
};

export default Home;

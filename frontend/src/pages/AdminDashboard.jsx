import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { fetchCategories, createCategory, deleteCategory } from '../store/slices/categorySlice';
import { fetchBlogs, deleteBlog } from '../store/slices/blogSlice';
import userService from '../services/userService';
import LoadingSpinner from '../components/LoadingSpinner';

const tabs = ['Overview', 'Blogs', 'Users', 'Categories'];

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { categories } = useSelector((state) => state.category);
  const { blogs, loading: blogLoading } = useSelector((state) => state.blog);
  const [activeTab, setActiveTab] = useState('Overview');
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [catLoading, setCatLoading] = useState(false);

  useEffect(() => {
    dispatch(fetchCategories());
    dispatch(fetchBlogs({ limit: 50 }));
  }, [dispatch]);

  useEffect(() => {
    if (activeTab === 'Users' && users.length === 0) {
      setUsersLoading(true);
      userService.getAllUsers()
        .then((res) => setUsers(res.users || []))
        .catch(() => toast.error('Failed to load users'))
        .finally(() => setUsersLoading(false));
    }
  }, [activeTab]);

  const handleDeleteBlog = async (id) => {
    if (!window.confirm('Delete this blog permanently?')) return;
    const result = await dispatch(deleteBlog(id));
    if (deleteBlog.fulfilled.match(result)) toast.success('Blog deleted');
    else toast.error('Failed to delete blog');
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await userService.deleteUser(id);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    setCatLoading(true);
    const result = await dispatch(createCategory(newCategory));
    if (createCategory.fulfilled.match(result)) {
      toast.success('Category created');
      setNewCategory({ name: '', description: '' });
    } else {
      toast.error(result.payload || 'Failed to create category');
    }
    setCatLoading(false);
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    const result = await dispatch(deleteCategory(id));
    if (deleteCategory.fulfilled.match(result)) toast.success('Category deleted');
    else toast.error('Failed to delete category');
  };

  const stats = [
    { label: 'Total Blogs', value: blogs.length, color: 'bg-blue-50 text-blue-700' },
    { label: 'Total Users', value: users.length, color: 'bg-green-50 text-green-700' },
    { label: 'Categories', value: categories.length, color: 'bg-purple-50 text-purple-700' },
    { label: 'Total Likes', value: blogs.reduce((s, b) => s + (b.likes?.length || 0), 0), color: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-500 mt-1">Manage your blog platform</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-xl border border-gray-200 p-1 mb-8 w-fit">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === tab ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'Overview' && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
            {stats.map((stat) => (
              <div key={stat.label} className={`rounded-2xl p-6 ${stat.color}`}>
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-sm font-medium mt-1 opacity-80">{stat.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Blogs Tab */}
        {activeTab === 'Blogs' && (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">All Blogs ({blogs.length})</h2>
            </div>
            {blogLoading ? <LoadingSpinner /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Title</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Author</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Category</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Likes</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Date</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {blogs.map((blog) => (
                      <tr key={blog._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900 max-w-xs truncate">{blog.title}</td>
                        <td className="px-6 py-4 text-gray-600">{blog.author?.name}</td>
                        <td className="px-6 py-4">
                          {blog.category && <span className="badge bg-primary-50 text-primary-700">{blog.category.name}</span>}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{blog.likes?.length || 0}</td>
                        <td className="px-6 py-4 text-gray-500">{blog.createdAt ? format(new Date(blog.createdAt), 'MMM d, yyyy') : ''}</td>
                        <td className="px-6 py-4">
                          <button onClick={() => handleDeleteBlog(blog._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'Users' && (
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">All Users ({users.length})</h2>
            </div>
            {usersLoading ? <LoadingSpinner /> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">User</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Email</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Role</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Joined</th>
                      <th className="text-left px-6 py-3 text-gray-500 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {users.map((u) => (
                      <tr key={u._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 flex items-center gap-3">
                          {u.profileImage ? (
                            <img src={u.profileImage} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-semibold">
                              {u.name?.[0]?.toUpperCase()}
                            </div>
                          )}
                          <span className="font-medium text-gray-900">{u.name}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-600">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className={`badge ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                            {u.role}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">{u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : ''}</td>
                        <td className="px-6 py-4">
                          {u.role !== 'admin' && (
                            <button onClick={() => handleDeleteUser(u._id)} className="text-red-500 hover:text-red-700 text-xs font-medium">
                              Delete
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Categories Tab */}
        {activeTab === 'Categories' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Create Category */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-5">Create Category</h2>
              <form onSubmit={handleCreateCategory} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Name *</label>
                  <input
                    type="text"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g. Technology"
                    className="input-field"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
                  <textarea
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Optional description..."
                    rows={3}
                    className="input-field resize-none"
                  />
                </div>
                <button type="submit" disabled={catLoading} className="btn-primary w-full">
                  {catLoading ? 'Creating...' : 'Create Category'}
                </button>
              </form>
            </div>

            {/* Existing Categories */}
            <div className="bg-white rounded-2xl border border-gray-200 p-6">
              <h2 className="font-semibold text-gray-900 mb-5">Existing Categories ({categories.length})</h2>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {categories.length === 0 ? (
                  <p className="text-gray-400 text-sm text-center py-8">No categories yet</p>
                ) : (
                  categories.map((cat) => (
                    <div key={cat._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900 text-sm">{cat.name}</p>
                        {cat.description && <p className="text-xs text-gray-500 mt-0.5">{cat.description}</p>}
                      </div>
                      <button onClick={() => handleDeleteCategory(cat._id)} className="text-red-500 hover:text-red-700 text-xs font-medium ml-3 flex-shrink-0">
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;

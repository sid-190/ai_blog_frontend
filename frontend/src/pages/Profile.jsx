import { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { updateProfile, removeAvatar } from '../store/slices/authSlice';
import { fetchMyBlogs, deleteBlog } from '../store/slices/blogSlice';
import LoadingSpinner from '../components/LoadingSpinner';

const Profile = () => {
  const dispatch = useDispatch();
  const { user, loading: authLoading } = useSelector((state) => state.auth);
  const { myBlogs, loading: blogLoading } = useSelector((state) => state.blog);
  const [editMode, setEditMode] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const fileRef = useRef();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    dispatch(fetchMyBlogs());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      reset({ name: user.name, bio: user.bio || '' });
      setAvatarPreview(user.profileImage || null);
    }
  }, [user, reset]);

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image too large (max 5MB)'); return; }
    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
  };

  const handleRemoveAvatar = async () => {
    if (!window.confirm('Remove your profile photo?')) return;
    const result = await dispatch(removeAvatar(user._id));
    if (removeAvatar.fulfilled.match(result)) {
      toast.success('Profile photo removed');
      setAvatarPreview(null);
      setAvatarFile(null);
    } else {
      toast.error(result.payload || 'Failed to remove photo');
    }
  };

  const onSubmit = async (data) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('bio', data.bio || '');
    if (avatarFile) formData.append('profileImage', avatarFile);

    const result = await dispatch(updateProfile({ id: user._id, data: formData }));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated!');
      setEditMode(false);
      setAvatarFile(null);
    } else {
      toast.error(result.payload || 'Update failed');
    }
  };

  const handleDeleteBlog = async (blogId) => {
    if (!window.confirm('Delete this blog?')) return;
    const result = await dispatch(deleteBlog(blogId));
    if (deleteBlog.fulfilled.match(result)) toast.success('Blog deleted');
    else toast.error('Failed to delete blog');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 text-center sticky top-24">
              {/* Avatar */}
              <div className="relative inline-block mb-4">
                {avatarPreview ? (
                  <img src={avatarPreview} alt={user?.name} className="w-24 h-24 rounded-full object-cover mx-auto" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary-600 flex items-center justify-center text-white text-3xl font-bold mx-auto">
                    {user?.name?.[0]?.toUpperCase()}
                  </div>
                )}
                {editMode && (
                  <button
                    onClick={() => fileRef.current.click()}
                    className="absolute bottom-0 right-0 bg-primary-600 text-white rounded-full p-1.5 shadow-md hover:bg-primary-700"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </button>
                )}
              </div>
              {editMode && avatarPreview && !avatarFile && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={authLoading}
                  className="mt-1 text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Remove Photo
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarChange} className="hidden" />

              {editMode ? (
                <form onSubmit={handleSubmit(onSubmit)} className="text-left space-y-3">
                  <div>
                    <label className="text-xs font-medium text-gray-600">Name</label>
                    <input
                      {...register('name', { required: 'Name is required' })}
                      className="input-field text-sm"
                    />
                    {errors.name && <p className="text-red-500 text-xs">{errors.name.message}</p>}
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-600">Bio</label>
                    <textarea {...register('bio')} rows={3} maxLength={300} className="input-field text-sm resize-none" placeholder="Tell us about yourself..." />
                  </div>
                  <div className="flex gap-2">
                    <button type="submit" disabled={authLoading} className="btn-primary flex-1 text-sm py-2">
                      {authLoading ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setEditMode(false)} className="btn-secondary flex-1 text-sm py-2">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                  <p className="text-gray-500 text-sm mb-1">{user?.email}</p>
                  <span className={`badge mt-1 mb-3 ${user?.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}`}>
                    {user?.role}
                  </span>
                  {user?.bio && <p className="text-gray-600 text-sm mb-4">{user.bio}</p>}
                  <p className="text-xs text-gray-400 mb-4">
                    Member since {user?.createdAt ? format(new Date(user.createdAt), 'MMMM yyyy') : ''}
                  </p>
                  <button onClick={() => setEditMode(true)} className="btn-secondary w-full text-sm">
                    Edit Profile
                  </button>
                </>
              )}

              {/* Stats */}
              <div className="mt-6 pt-6 border-t border-gray-100 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{myBlogs.length}</p>
                  <p className="text-xs text-gray-500">Blogs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {myBlogs.reduce((sum, b) => sum + (b.likes?.length || 0), 0)}
                  </p>
                  <p className="text-xs text-gray-500">Total Likes</p>
                </div>
              </div>
            </div>
          </div>

          {/* My Blogs */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">My Blogs</h2>
              <Link to="/create" className="btn-primary text-sm">+ New Blog</Link>
            </div>

            {blogLoading ? (
              <LoadingSpinner />
            ) : myBlogs.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
                <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <p className="text-gray-500 mb-4">You haven't written any blogs yet</p>
                <Link to="/create" className="btn-primary">Write your first blog</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {myBlogs.map((blog) => (
                  <div key={blog._id} className="bg-white rounded-xl border border-gray-200 p-5 flex gap-4">
                    {blog.coverImage && (
                      <img src={blog.coverImage} alt={blog.title} className="w-24 h-20 rounded-lg object-cover flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <Link to={`/blog/${blog._id}`} className="font-semibold text-gray-900 hover:text-primary-600 line-clamp-2 flex-1">
                          {blog.title}
                        </Link>
                        <div className="flex gap-2 flex-shrink-0">
                          <Link to={`/edit/${blog._id}`} className="text-xs text-gray-500 hover:text-primary-600 border border-gray-300 rounded px-2 py-1">
                            Edit
                          </Link>
                          <button onClick={() => handleDeleteBlog(blog._id)} className="text-xs text-red-500 hover:text-red-700 border border-red-200 rounded px-2 py-1">
                            Delete
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                        {blog.category && <span className="badge bg-primary-50 text-primary-700">{blog.category.name}</span>}
                        <span>{blog.createdAt ? format(new Date(blog.createdAt), 'MMM d, yyyy') : ''}</span>
                        <span className="flex items-center gap-1">
                          <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                          </svg>
                          {blog.likes?.length || 0}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

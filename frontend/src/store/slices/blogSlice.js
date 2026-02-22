import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import blogService from '../../services/blogService';

export const fetchBlogs = createAsyncThunk('blog/fetchAll', async (params, thunkAPI) => {
  try {
    return await blogService.getBlogs(params);
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to fetch blogs');
  }
});

export const fetchBlogById = createAsyncThunk('blog/fetchById', async (id, thunkAPI) => {
  try {
    return await blogService.getBlogById(id);
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Blog not found');
  }
});

export const createBlog = createAsyncThunk('blog/create', async (data, thunkAPI) => {
  try {
    return await blogService.createBlog(data);
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to create blog');
  }
});

export const updateBlog = createAsyncThunk('blog/update', async ({ id, data }, thunkAPI) => {
  try {
    return await blogService.updateBlog(id, data);
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to update blog');
  }
});

export const deleteBlog = createAsyncThunk('blog/delete', async (id, thunkAPI) => {
  try {
    await blogService.deleteBlog(id);
    return id;
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to delete blog');
  }
});

export const toggleLike = createAsyncThunk('blog/toggleLike', async (id, thunkAPI) => {
  try {
    return await blogService.toggleLike(id);
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to toggle like');
  }
});

export const fetchMyBlogs = createAsyncThunk('blog/fetchMine', async (_, thunkAPI) => {
  try {
    return await blogService.getMyBlogs();
  } catch (err) {
    return thunkAPI.rejectWithValue(err.response?.data?.message || 'Failed to fetch your blogs');
  }
});

const blogSlice = createSlice({
  name: 'blog',
  initialState: {
    blogs: [],
    currentBlog: null,
    myBlogs: [],
    total: 0,
    pages: 1,
    page: 1,
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentBlog: (state) => { state.currentBlog = null; },
    clearError: (state) => { state.error = null; },
    updateComments: (state, action) => {
      if (state.currentBlog) {
        state.currentBlog.comments = action.payload;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBlogs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBlogs.fulfilled, (state, action) => {
        state.loading = false;
        state.blogs = action.payload.blogs;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.page = action.payload.page;
      })
      .addCase(fetchBlogs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(fetchBlogById.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchBlogById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBlog = action.payload.blog;
      })
      .addCase(fetchBlogById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(createBlog.pending, (state) => { state.loading = true; })
      .addCase(createBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.myBlogs.unshift(action.payload.blog);
      })
      .addCase(createBlog.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      .addCase(updateBlog.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBlog = action.payload.blog;
        const idx = state.myBlogs.findIndex((b) => b._id === action.payload.blog._id);
        if (idx !== -1) state.myBlogs[idx] = action.payload.blog;
      })

      .addCase(deleteBlog.fulfilled, (state, action) => {
        state.myBlogs = state.myBlogs.filter((b) => b._id !== action.payload);
        state.blogs = state.blogs.filter((b) => b._id !== action.payload);
      })

      .addCase(toggleLike.fulfilled, (state, action) => {
        const blogId = action.meta.arg; // blog ID passed to the thunk
        if (state.currentBlog) {
          state.currentBlog.likes = action.payload.likes;
        }
        // Sync likes count in the home page blog list too
        const idx = state.blogs.findIndex((b) => b._id === blogId);
        if (idx !== -1) {
          state.blogs[idx] = { ...state.blogs[idx], likes: action.payload.likes };
        }
      })

      .addCase(fetchMyBlogs.fulfilled, (state, action) => {
        state.myBlogs = action.payload.blogs;
      });
  },
});

export const { clearCurrentBlog, clearError, updateComments } = blogSlice.actions;
export default blogSlice.reducer;

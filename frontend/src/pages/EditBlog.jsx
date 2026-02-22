import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { fetchBlogById, updateBlog } from "../store/slices/blogSlice";
import { fetchCategories } from "../store/slices/categorySlice";
import LoadingSpinner from "../components/LoadingSpinner";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike", "blockquote", "code-block"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"],
  ],
};

const EditBlog = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentBlog: blog, loading } = useSelector((state) => state.blog);
  const { categories } = useSelector((state) => state.category);
  const { user } = useSelector((state) => state.auth);

  const [content, setContent] = useState("");
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const fileRef = useRef();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    dispatch(fetchBlogById(id));
    dispatch(fetchCategories());
  }, [id, dispatch]);

  useEffect(() => {
    if (blog) {
      if (user && user._id !== blog.author?._id && user.role !== "admin") {
        toast.error("Not authorized to edit this blog");
        navigate("/");
        return;
      }
      reset({
        title: blog.title,
        category: blog.category?._id,
        tags: blog.tags?.join(", "),
      });
      setContent(blog.content || "");
      setCoverPreview(blog.coverImage || null);
    }
  }, [blog, reset, user, navigate]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      return;
    }
    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const onSubmit = async (data) => {
    if (!content || content.replace(/<[^>]+>/g, "").trim().length < 50) {
      toast.error("Content must be at least 50 characters");
      return;
    }
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("content", content);
    formData.append("category", data.category);
    formData.append(
      "tags",
      JSON.stringify(
        data.tags
          ? data.tags
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean)
          : [],
      ),
    );
    if (coverFile) formData.append("coverImage", coverFile);

    const result = await dispatch(updateBlog({ id, data: formData }));
    if (updateBlog.fulfilled.match(result)) {
      toast.success("Blog updated!");
      navigate(`/blog/${id}`);
    } else {
      toast.error(result.payload || "Failed to update blog");
    }
  };

  const inputClasses = (error) => `
    w-full px-4 py-3 rounded-xl border transition-all duration-200 outline-none text-gray-800
    ${
      error
        ? "border-red-400 focus:border-red-500 bg-red-50/30"
        : "border-gray-200 focus:border-primary-500 focus:ring-4 focus:ring-primary-500/10 bg-white"
    }
  `;

  if (loading && !blog) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Top Navigation Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <span className="text-primary-600 font-bold text-xs uppercase tracking-widest mb-1 block">
              Editor Mode
            </span>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Edit Post
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-800 transition-colors"
            >
              Discard Changes
            </button>
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-8 rounded-xl shadow-lg shadow-primary-200 transition-all active:scale-95 disabled:opacity-70 flex items-center gap-2"
            >
              {loading ? "Saving..." : "Update Blog"}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Main Content Area */}
          <div className="lg:col-span-2 space-y-6">
            {/* Headline Input */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-3">
                Post Title
              </label>
              <input
                type="text"
                {...register("title", { required: "Title is required" })}
                placeholder="Blog title..."
                className="w-full text-2xl md:text-3xl font-bold border-none outline-none placeholder:text-gray-300 bg-transparent p-0 focus:ring-0"
              />
              <div className="h-[1px] w-full bg-gray-100 mt-4" />
              {errors.title && (
                <p className="text-red-500 text-xs mt-2 font-medium">
                  ✕ {errors.title.message}
                </p>
              )}
            </div>

            {/* Content Editor */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 p-6 pb-0">
                Body Content
              </label>
              <div className="prose-editor">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={quillModules}
                  className="editor-custom-height"
                />
              </div>
            </div>
          </div>

          {/* Sidebar Meta Info */}
          <div className="space-y-6">
            {/* Cover Image */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-4">
                Feature Image
              </label>
              <div
                onClick={() => fileRef.current.click()}
                className={`relative group border-2 border-dashed rounded-2xl cursor-pointer overflow-hidden transition-all duration-300 h-48 flex items-center justify-center
                  ${coverPreview ? "border-transparent" : "border-gray-200 hover:border-primary-400 hover:bg-primary-50/30"}`}
              >
                {coverPreview ? (
                  <>
                    <img
                      src={coverPreview}
                      alt="Cover"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-sm font-bold bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg text-center mx-4">
                        Replace Image
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                      <svg
                        className="w-6 h-6 text-gray-400"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      Add Image
                    </span>
                  </div>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Settings Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-5">
              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-3">
                  Category
                </label>
                <select
                  {...register("category", {
                    required: "Category is required",
                  })}
                  className={inputClasses(errors.category)}
                >
                  <option value="">Choose category</option>
                  {categories.map((cat) => (
                    <option key={cat._id} value={cat._id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-3">
                  Tags
                </label>
                <input
                  type="text"
                  {...register("tags")}
                  placeholder="tech, lifestyle..."
                  className={inputClasses()}
                />
              </div>
            </div>
          </div>
        </form>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ql-container.ql-snow { border: none !important; font-family: inherit; font-size: 1.1rem; }
        .ql-toolbar.ql-snow { border: none !important; border-bottom: 1px solid #f3f4f6 !important; padding: 12px 24px !important; }
        .editor-custom-height .ql-editor { min-height: 400px; padding: 24px !important; }
        .ql-editor.ql-blank::before { color: #d1d5db !important; font-style: normal !important; }
      `,
        }}
      />
    </div>
  );
};

export default EditBlog;

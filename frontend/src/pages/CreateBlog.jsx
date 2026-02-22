import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { createBlog } from "../store/slices/blogSlice";
import { fetchCategories } from "../store/slices/categorySlice";

const quillModules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike", "blockquote", "code-block"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link", "image"],
    ["clean"],
  ],
};

const CreateBlog = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.blog);
  const { categories } = useSelector((state) => state.category);
  const [content, setContent] = useState("");
  const [coverPreview, setCoverPreview] = useState(null);
  const [coverFile, setCoverFile] = useState(null);
  const fileRef = useRef();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    dispatch(fetchCategories());
  }, [dispatch]);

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

    const result = await dispatch(createBlog(formData));
    if (createBlog.fulfilled.match(result)) {
      toast.success("Blog published!");
      navigate(`/blog/${result.payload.blog._id}`);
    } else {
      toast.error(result.payload || "Failed to create blog");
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

  return (
    <div className="min-h-screen bg-gray-50/50 py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              Write a New Blog
            </h1>
            <p className="text-gray-500 mt-1 font-medium">
              Share your thoughts with the world.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-2.5 text-sm font-semibold text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit(onSubmit)}
              disabled={loading}
              className="bg-primary-600 hover:bg-primary-700 text-white font-bold py-2.5 px-8 rounded-xl shadow-lg shadow-primary-200 transition-all active:scale-95 disabled:opacity-70 flex items-center gap-2"
            >
              {loading ? "Publishing..." : "Publish Blog"}
            </button>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="grid grid-cols-1 lg:grid-cols-3 gap-8"
        >
          {/* Main Editor Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Title Input */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-3">
                Blog Title
              </label>
              <input
                type="text"
                {...register("title", {
                  required: "Title is required",
                  maxLength: {
                    value: 200,
                    message: "Title cannot exceed 200 characters",
                  },
                })}
                placeholder="Enter a catchy title..."
                className="w-full text-2xl md:text-3xl font-bold border-none outline-none placeholder:text-gray-300 bg-transparent p-0 focus:ring-0"
              />
              <div className="h-[1px] w-full bg-gray-100 mt-4" />
              {errors.title && (
                <p className="text-red-500 text-xs mt-2 font-medium">
                  ✕ {errors.title.message}
                </p>
              )}
            </div>

            {/* Rich Text Editor */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 p-6 pb-0">
                Content Body
              </label>
              <div className="prose-editor">
                <ReactQuill
                  theme="snow"
                  value={content}
                  onChange={setContent}
                  modules={quillModules}
                  placeholder="Start writing your story..."
                  className="editor-custom-height"
                />
              </div>
            </div>
          </div>

          {/* Sidebar Section */}
          <div className="space-y-6">
            {/* Cover Image Uploader */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-4">
                Cover Image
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
                      alt="Cover preview"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-sm font-bold bg-white/20 backdrop-blur-md px-4 py-2 rounded-lg">
                        Change Image
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center p-4">
                    <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-100 transition-colors">
                      <svg
                        className="w-6 h-6 text-gray-400 group-hover:text-primary-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </div>
                    <span className="text-xs text-gray-500 font-medium">
                      Upload high-res cover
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
              <p className="text-[10px] text-gray-400 mt-3 text-center uppercase tracking-tighter">
                Recommended: 1200 x 630px (Max 5MB)
              </p>
            </div>

            {/* Category & Tags */}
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
                {errors.category && (
                  <p className="text-red-500 text-xs mt-2 font-medium">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs uppercase tracking-widest font-bold text-gray-400 mb-3">
                  Tags
                </label>
                <input
                  type="text"
                  {...register("tags")}
                  placeholder="tech, lifestyle, tutorial..."
                  className={inputClasses()}
                />
                <p className="text-[10px] text-gray-400 mt-2 italic">
                  Separate with commas
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Global CSS for Quill Enhancement */}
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

export default CreateBlog;

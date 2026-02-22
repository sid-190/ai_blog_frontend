import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-hot-toast';
import { format } from 'date-fns';
import { updateComments } from '../store/slices/blogSlice';
import commentService from '../services/commentService';

const CommentSection = ({ blogId, comments = [] }) => {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      const res = await commentService.addComment(blogId, { content });
      dispatch(updateComments([res.comment, ...comments]));
      setContent('');
      toast.success('Comment added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditComment = async (id) => {
    if (!editContent.trim()) return;
    try {
      const res = await commentService.updateComment(id, { content: editContent });
      dispatch(updateComments(comments.map((c) => (c._id === id ? res.comment : c))));
      setEditingId(null);
      toast.success('Comment updated');
    } catch (err) {
      toast.error('Failed to update comment');
    }
  };

  const handleDeleteComment = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await commentService.deleteComment(id);
      dispatch(updateComments(comments.filter((c) => c._id !== id)));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error('Failed to delete comment');
    }
  };

  return (
    <section className="mt-12">
      <h3 className="text-xl font-bold text-gray-900 mb-6">
        Comments ({comments.length})
      </h3>

      {/* Add Comment */}
      {isAuthenticated ? (
        <form onSubmit={handleAddComment} className="mb-8">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share your thoughts..."
            rows={3}
            maxLength={1000}
            className="input-field resize-none mb-2"
          />
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-400">{content.length}/1000</span>
            <button type="submit" disabled={submitting || !content.trim()} className="btn-primary">
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-gray-50 rounded-lg p-4 mb-8 text-center text-gray-600">
          <a href="/login" className="text-primary-600 font-medium hover:underline">Login</a> to join the conversation
        </div>
      )}

      {/* Comments List */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="bg-white rounded-xl border border-gray-100 p-4">
              <div className="flex items-start gap-3">
                {comment.user?.profileImage ? (
                  <img src={comment.user.profileImage} alt={comment.user?.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                    {comment.user?.name?.[0]?.toUpperCase()}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-semibold text-sm text-gray-900">{comment.user?.name}</span>
                    <span className="text-xs text-gray-400">{format(new Date(comment.createdAt), 'MMM d, yyyy')}</span>
                  </div>

                  {editingId === comment._id ? (
                    <div>
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={2}
                        className="input-field resize-none text-sm mb-2"
                      />
                      <div className="flex gap-2">
                        <button onClick={() => handleEditComment(comment._id)} className="btn-primary text-sm py-1">Save</button>
                        <button onClick={() => setEditingId(null)} className="btn-secondary text-sm py-1">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-gray-700 text-sm leading-relaxed">{comment.content}</p>
                  )}

                  {/* Edit/Delete actions */}
                  {user && (user._id === comment.user?._id || user.role === 'admin') && editingId !== comment._id && (
                    <div className="flex gap-3 mt-2">
                      {user._id === comment.user?._id && (
                        <button
                          onClick={() => { setEditingId(comment._id); setEditContent(comment.content); }}
                          className="text-xs text-gray-500 hover:text-primary-600"
                        >
                          Edit
                        </button>
                      )}
                      <button onClick={() => handleDeleteComment(comment._id)} className="text-xs text-gray-500 hover:text-red-600">
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default CommentSection;

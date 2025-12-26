import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { commentService } from '../services/commentService';
import { toast } from 'react-toastify';
import { useSearchParams } from 'react-router-dom';

const Comments = () => {
  const { currentTenant, user, isAgent, permissions } = useAuth();
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', sentiment: '', platform: '' });
  const [replyingComment, setReplyingComment] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [searchParams] = useSearchParams();
  const myCommentsParam = searchParams.get('myComments');
  const showMyComments = myCommentsParam === 'true' || (isAgent && myCommentsParam !== 'false');

  useEffect(() => {
    if (currentTenant) {
      loadComments();
    }
  }, [currentTenant, filters, showMyComments]);

  const loadComments = async () => {
    try {
      setLoading(true);
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      const response = await commentService.getAll(tenantId, filters, showMyComments);
      setComments(response.comments || []);
    } catch (error) {
      toast.error('Failed to load comments');
    } finally {
      setLoading(false);
    }
  };

  const handleReply = async (commentId, replyMessage = '', autoReply = false) => {
    try {
      if (!autoReply && !replyMessage.trim()) {
        toast.error('Please enter a reply message');
        return;
      }

      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      await commentService.reply(tenantId, commentId, replyMessage, autoReply);
      toast.success('Reply sent successfully');
      setReplyingComment(null);
      setReplyText('');
      loadComments();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send reply');
    }
  };

  const handleStatusUpdate = async (commentId, newStatus) => {
    try {
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      await commentService.update(tenantId, commentId, { status: newStatus });
      toast.success('Status updated successfully');
      loadComments();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const handleMarkAsLead = async (commentId) => {
    try {
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      await commentService.update(tenantId, commentId, { isLead: true });
      toast.success('Comment marked as lead');
      loadComments();
    } catch (error) {
      toast.error('Failed to mark as lead');
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-100 text-green-800';
      case 'negative':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">
            {showMyComments ? 'My Comments' : 'All Comments'}
          </h1>
          {showMyComments && (
            <p className="text-gray-600 mt-1">Comments assigned to you</p>
          )}
        </div>
        <div className="flex space-x-4">
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Status</option>
            <option value="new">New</option>
            <option value="in_progress">In Progress</option>
            <option value="replied">Replied</option>
            <option value="resolved">Resolved</option>
          </select>
          <select
            value={filters.sentiment}
            onChange={(e) => setFilters({ ...filters, sentiment: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Sentiment</option>
            <option value="positive">Positive</option>
            <option value="negative">Negative</option>
            <option value="neutral">Neutral</option>
          </select>
          <select
            value={filters.platform}
            onChange={(e) => setFilters({ ...filters, platform: e.target.value })}
            className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Platforms</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
          </select>
        </div>
      </div>

      {comments.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">No comments found</h3>
          <p className="text-gray-500">
            {showMyComments
              ? "You don't have any assigned comments at the moment."
              : 'No comments match your filters.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Platform</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Author</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Comment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Sentiment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comments.map((comment) => (
                <tr key={comment._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm capitalize">{comment.platform}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div>
                      <div className="font-medium">
                        {comment.author?.name || comment.author?.username || 'Unknown'}
                      </div>
                      {comment.assignedTo && (
                        <div className="text-xs text-gray-500">
                          Assigned to: {comment.assignedTo.firstName} {comment.assignedTo.lastName}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm max-w-md">
                    <div className="truncate">{comment.commentText}</div>
                    {comment.isLead && (
                      <span className="inline-block mt-1 px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded">
                        Lead
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSentimentColor(comment.sentiment)}`}>
                      {comment.sentiment}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {!isAgent ? (
                      <select
                        value={comment.status}
                        onChange={(e) => handleStatusUpdate(comment._id, e.target.value)}
                        className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-indigo-500"
                      >
                        <option value="new">New</option>
                        <option value="in_progress">In Progress</option>
                        <option value="replied">Replied</option>
                        <option value="resolved">Resolved</option>
                      </select>
                    ) : (
                      <span className="text-sm px-2 py-1 bg-blue-100 text-blue-800 rounded capitalize">
                        {comment.status}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm relative">
                    <div className="flex flex-col space-y-2">
                      {!comment.isReplied && permissions?.comments?.reply && (
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleReply(comment._id, '', true)}
                            className="text-indigo-600 hover:text-indigo-900 text-xs font-medium"
                            title="Auto Reply"
                          >
                            Auto Reply
                          </button>
                          <button
                            onClick={() => setReplyingComment(replyingComment === comment._id ? null : comment._id)}
                            className="text-green-600 hover:text-green-900 text-xs font-medium"
                            title="Manual Reply"
                          >
                            Reply
                          </button>
                        </div>
                      )}
                      {comment.isReplied && (
                        <div className="text-xs">
                          <span className="text-green-600 font-medium">✓ Replied</span>
                          {comment.isAutoReply && (
                            <span className="ml-2 text-gray-500">(Auto)</span>
                          )}
                        </div>
                      )}
                      {permissions?.leads?.create && !comment.isLead && (
                        <button
                          onClick={() => handleMarkAsLead(comment._id)}
                          className="text-xs text-yellow-600 hover:text-yellow-900"
                        >
                          Mark as Lead
                        </button>
                      )}
                    </div>

                    {/* Reply Modal */}
                    {replyingComment === comment._id && (
                      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md">
                          <h3 className="text-lg font-semibold mb-4">Reply to Comment</h3>
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Type your reply..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-indigo-500"
                            rows="4"
                          />
                          <div className="flex justify-end space-x-2">
                            <button
                              onClick={() => {
                                setReplyingComment(null);
                                setReplyText('');
                              }}
                              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReply(comment._id, replyText, false)}
                              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded hover:bg-indigo-700"
                            >
                              Send Reply
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Comments;


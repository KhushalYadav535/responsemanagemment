import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { postService } from '../services/postService';
import { toast } from 'react-toastify';

const platformOptions = [
  { value: '', label: 'All platforms' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
];

const Posts = () => {
  const { currentTenant } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [platform, setPlatform] = useState('');

  const tenantId = useMemo(
    () => currentTenant?.id || currentTenant?.tenant?._id || currentTenant?.tenant,
    [currentTenant]
  );

  useEffect(() => {
    if (tenantId) {
      loadPosts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, platform]);

  const loadPosts = async () => {
    try {
      setLoading(true);
      const data = await postService.getAll(tenantId, { platform });
      setPosts(data.posts || []);
    } catch (error) {
      toast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString();
  };

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Posts</h1>
          <p className="text-gray-600">Posts fetched/stored for this tenant.</p>
        </div>
        <div>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
          >
            {platformOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-6">Loading posts...</div>
      ) : posts.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-10 text-center">
          <div className="text-5xl mb-3">🗂️</div>
          <p className="text-gray-600">No posts found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {posts.map(post => (
            <div key={post._id} className="bg-white rounded-lg shadow p-4 space-y-2">
              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className="capitalize">{post.platform}</span>
                <span>{formatDate(post.postedAt || post.createdAt)}</span>
              </div>
              {post.mediaUrl && (
                <div className="aspect-video bg-gray-100 rounded overflow-hidden">
                  <img src={post.mediaUrl} alt="media" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="text-sm text-gray-800 line-clamp-3">{post.caption || '—'}</div>
              <div className="text-xs text-gray-500 break-all">{post.permalink}</div>
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="px-2 py-1 bg-gray-100 rounded">👍 {post.metrics?.likes ?? 0}</span>
                <span className="px-2 py-1 bg-gray-100 rounded">💬 {post.metrics?.comments ?? 0}</span>
                <span className="px-2 py-1 bg-gray-100 rounded">🔁 {post.metrics?.shares ?? 0}</span>
                <span className="px-2 py-1 bg-gray-100 rounded">💾 {post.metrics?.saves ?? 0}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Posts;


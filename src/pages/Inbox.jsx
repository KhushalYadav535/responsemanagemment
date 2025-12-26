import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { inboxService } from '../services/inboxService';
import { toast } from 'react-toastify';

const typeOptions = [
  { value: '', label: 'All types' },
  { value: 'comment', label: 'Comments' },
  { value: 'dm', label: 'DMs' },
  { value: 'reaction', label: 'Reactions' },
  { value: 'mention', label: 'Mentions' },
];

const platformOptions = [
  { value: '', label: 'All platforms' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
];

const urgencyOptions = [
  { value: '', label: 'Any urgency' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

const Inbox = () => {
  const { currentTenant, user, isAgent } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    type: '',
    platform: '',
    urgency: '',
    read: '',
    mine: isAgent ? 'true' : '',
  });

  const tenantId = useMemo(
    () => currentTenant?.id || currentTenant?.tenant?._id || currentTenant?.tenant,
    [currentTenant]
  );

  useEffect(() => {
    if (tenantId) {
      loadItems();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId, JSON.stringify(filters)]);

  const loadItems = async () => {
    try {
      setLoading(true);
      const data = await inboxService.getAll(tenantId, filters);
      setItems(data.items || []);
    } catch (error) {
      toast.error('Failed to load inbox');
    } finally {
      setLoading(false);
    }
  };

  const toggleRead = async (itemId, current) => {
    try {
      await inboxService.markRead(tenantId, itemId, !current);
      setItems(prev => prev.map(i => (i._id === itemId ? { ...i, read: !current } : i)));
    } catch (error) {
      toast.error('Failed to update read status');
    }
  };

  const assignToMe = async (itemId) => {
    try {
      await inboxService.assign(tenantId, itemId, user?.id);
      loadItems();
    } catch (error) {
      toast.error('Failed to assign item');
    }
  };

  const renderBadge = (text, color) => (
    <span className={`px-2 py-1 text-xs rounded-full ${color}`}>{text}</span>
  );

  if (loading) {
    return <div className="p-6">Loading inbox...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:space-x-4 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold">Inbox</h1>
          <p className="text-gray-600">Unified feed for comments and DMs.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            value={filters.type}
            onChange={(e) => setFilters(f => ({ ...f, type: e.target.value }))}
          >
            {typeOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            value={filters.platform}
            onChange={(e) => setFilters(f => ({ ...f, platform: e.target.value }))}
          >
            {platformOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            value={filters.urgency}
            onChange={(e) => setFilters(f => ({ ...f, urgency: e.target.value }))}
          >
            {urgencyOptions.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <select
            className="border border-gray-300 rounded-md px-3 py-2 text-sm"
            value={filters.read}
            onChange={(e) => setFilters(f => ({ ...f, read: e.target.value }))}
          >
            <option value="">All</option>
            <option value="false">Unread</option>
            <option value="true">Read</option>
          </select>
          <label className="inline-flex items-center space-x-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={filters.mine === 'true'}
              onChange={(e) => setFilters(f => ({ ...f, mine: e.target.checked ? 'true' : '' }))}
              className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
            />
            <span>My items</span>
          </label>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-10 text-center">
          <div className="text-5xl mb-3">📥</div>
          <p className="text-gray-600">No items found.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Type</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Platform</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Message</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Author</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Status</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Assigned</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {items.map(item => (
                <tr key={item._id} className={!item.read ? 'bg-indigo-50/40' : ''}>
                  <td className="px-4 py-3 text-sm capitalize">
                    {renderBadge(item.type, 'bg-gray-100 text-gray-800')}
                  </td>
                  <td className="px-4 py-3 text-sm capitalize">{item.platform}</td>
                  <td className="px-4 py-3 text-sm max-w-lg">
                    <div className="line-clamp-2">{item.messageText || '—'}</div>
                    {item.urgency && renderBadge(item.urgency, 'bg-yellow-100 text-yellow-800 ml-1')}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    <div className="font-medium">
                      {item.author?.name || item.author?.username || 'Unknown'}
                    </div>
                    {item.direction && (
                      <div className="text-xs text-gray-500 capitalize">{item.direction}</div>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm capitalize">
                    {renderBadge(item.status, 'bg-blue-100 text-blue-800')}
                    {item.read === false && renderBadge('Unread', 'bg-red-100 text-red-700 ml-2')}
                  </td>
                  <td className="px-4 py-3 text-sm">
                    {item.assignedTo
                      ? `${item.assignedTo.firstName || ''} ${item.assignedTo.lastName || ''}`.trim()
                      : 'Unassigned'}
                  </td>
                  <td className="px-4 py-3 text-sm space-x-2">
                    <button
                      onClick={() => toggleRead(item._id, item.read)}
                      className="text-indigo-600 hover:text-indigo-800"
                    >
                      {item.read ? 'Mark unread' : 'Mark read'}
                    </button>
                    <button
                      onClick={() => assignToMe(item._id)}
                      className="text-green-600 hover:text-green-800"
                    >
                      Assign to me
                    </button>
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

export default Inbox;


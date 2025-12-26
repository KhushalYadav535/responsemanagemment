import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { superAdminService } from '../services/superAdminService';
import { toast } from 'react-toastify';

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await superAdminService.getStats();
      setStats(data);
    } catch (error) {
      toast.error('Failed to load statistics');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Super Admin Dashboard</h1>
        <div className="flex space-x-4">
          <Link
            to="/super-admin/tenants"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Manage Tenants
          </Link>
          <Link
            to="/super-admin/users"
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
          >
            Manage Users
          </Link>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Total Tenants</h3>
          <p className="text-3xl font-bold">{stats?.tenants?.total || 0}</p>
          <p className="text-sm text-green-600 mt-1">
            {stats?.tenants?.active || 0} Active
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Total Users</h3>
          <p className="text-3xl font-bold">{stats?.users?.total || 0}</p>
          <p className="text-sm text-green-600 mt-1">
            {stats?.users?.active || 0} Active
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Total Comments</h3>
          <p className="text-3xl font-bold">{stats?.comments?.total || 0}</p>
          <p className="text-sm text-blue-600 mt-1">
            {stats?.comments?.new || 0} New
          </p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-gray-600 mb-2">Total Leads</h3>
          <p className="text-3xl font-bold">{stats?.leads?.total || 0}</p>
          <p className="text-sm text-green-600 mt-1">
            {stats?.leads?.qualified || 0} Qualified
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Link
          to="/super-admin/tenants"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
        >
          <div className="text-indigo-600 text-4xl mb-2">🏢</div>
          <h3 className="text-lg font-semibold mb-1">Tenants</h3>
          <p className="text-gray-600 text-sm">Manage all tenants</p>
        </Link>

        <Link
          to="/super-admin/users"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
        >
          <div className="text-indigo-600 text-4xl mb-2">👥</div>
          <h3 className="text-lg font-semibold mb-1">Users & Agents</h3>
          <p className="text-gray-600 text-sm">View all users</p>
        </Link>

        <Link
          to="/super-admin/comments"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
        >
          <div className="text-indigo-600 text-4xl mb-2">💬</div>
          <h3 className="text-lg font-semibold mb-1">All Comments</h3>
          <p className="text-gray-600 text-sm">View all comments</p>
        </Link>

        <Link
          to="/super-admin/leads"
          className="bg-white p-6 rounded-lg shadow hover:shadow-lg transition"
        >
          <div className="text-indigo-600 text-4xl mb-2">🎯</div>
          <h3 className="text-lg font-semibold mb-1">All Leads</h3>
          <p className="text-gray-600 text-sm">View all leads</p>
        </Link>
      </div>

      {/* Top Tenants */}
      {stats?.topTenants && stats.topTenants.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow mb-8">
          <h2 className="text-xl font-semibold mb-4">Top Tenants by Activity</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Tenant</th>
                  <th className="text-left py-2">Plan</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-right py-2">Comments</th>
                  <th className="text-right py-2">Leads</th>
                </tr>
              </thead>
              <tbody>
                {stats.topTenants.map((tenant) => (
                  <tr key={tenant._id} className="border-b">
                    <td className="py-2">{tenant.name}</td>
                    <td className="py-2">{tenant.plan}</td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-1 rounded text-xs ${
                          tenant.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {tenant.status}
                      </span>
                    </td>
                    <td className="text-right py-2">{tenant.commentCount}</td>
                    <td className="text-right py-2">{tenant.leadCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sentiment & Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stats?.comments?.sentiment && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Sentiment Distribution</h2>
            <div className="space-y-2">
              {stats.comments.sentiment.map((item) => (
                <div key={item._id} className="flex justify-between items-center">
                  <span className="capitalize">{item._id || 'neutral'}</span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {stats?.comments?.platform && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Platform Distribution</h2>
            <div className="space-y-2">
              {stats.comments.platform.map((item) => (
                <div key={item._id} className="flex justify-between items-center">
                  <span className="capitalize">{item._id}</span>
                  <span className="font-semibold">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuperAdminDashboard;



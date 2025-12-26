import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { commentService } from '../services/commentService';
import { leadService } from '../services/leadService';
import { agentService } from '../services/agentService';

const TenantDashboard = () => {
  const { currentTenant } = useAuth();
  const [stats, setStats] = useState({
    comments: { total: 0, new: 0, replied: 0 },
    leads: { total: 0, new: 0, qualified: 0 },
    agents: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentTenant) {
      loadStats();
    }
  }, [currentTenant]);

  const loadStats = async () => {
    try {
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;

      const [commentsRes, leadsRes, agentsRes] = await Promise.all([
        commentService.getAll(tenantId),
        leadService.getAll(tenantId),
        agentService.getAll(tenantId),
      ]);

      const comments = commentsRes.comments || [];
      const leads = leadsRes.leads || [];
      const agents = agentsRes || [];

      setStats({
        comments: {
          total: comments.length,
          new: comments.filter((c) => c.status === 'new').length,
          replied: comments.filter((c) => c.isReplied).length,
        },
        leads: {
          total: leads.length,
          new: leads.filter((l) => l.status === 'new').length,
          qualified: leads.filter((l) => l.status === 'qualified').length,
        },
        agents: agents.length || 0,
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600 mt-1">
            Welcome back! Here's what's happening with your tenant.
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">Total Comments</h3>
              <p className="text-3xl font-bold">{stats.comments.total}</p>
            </div>
            <div className="text-4xl">💬</div>
          </div>
          <Link to="/comments" className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block">
            View all →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">New Comments</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.comments.new}</p>
            </div>
            <div className="text-4xl">🔔</div>
          </div>
          <Link to="/comments?status=new" className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block">
            View new →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">Total Leads</h3>
              <p className="text-3xl font-bold">{stats.leads.total}</p>
            </div>
            <div className="text-4xl">🎯</div>
          </div>
          <Link to="/leads" className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block">
            View all →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">Team Members</h3>
              <p className="text-3xl font-bold">{stats.agents}</p>
            </div>
            <div className="text-4xl">👥</div>
          </div>
          <Link to="/team" className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block">
            Manage team →
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link
          to="/comments"
          className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-lg shadow-lg text-white hover:shadow-xl transition"
        >
          <div className="text-4xl mb-4">💬</div>
          <h3 className="text-xl font-semibold mb-2">Manage Comments</h3>
          <p className="text-indigo-100">
            View, reply, and manage all social media comments
          </p>
        </Link>

        <Link
          to="/leads"
          className="bg-gradient-to-r from-green-500 to-teal-600 p-6 rounded-lg shadow-lg text-white hover:shadow-xl transition"
        >
          <div className="text-4xl mb-4">🎯</div>
          <h3 className="text-xl font-semibold mb-2">Manage Leads</h3>
          <p className="text-green-100">
            Track and manage qualified leads from comments
          </p>
        </Link>

        <Link
          to="/team"
          className="bg-gradient-to-r from-blue-500 to-cyan-600 p-6 rounded-lg shadow-lg text-white hover:shadow-xl transition"
        >
          <div className="text-4xl mb-4">👥</div>
          <h3 className="text-xl font-semibold mb-2">Manage Team</h3>
          <p className="text-blue-100">
            Add agents, assign roles, and manage permissions
          </p>
        </Link>
      </div>

      {/* Recent Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Recent Comments</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium">Total Comments</p>
                <p className="text-sm text-gray-600">{stats.comments.total} comments processed</p>
              </div>
              <span className="text-2xl font-bold text-indigo-600">{stats.comments.total}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
              <div>
                <p className="font-medium">Replied</p>
                <p className="text-sm text-gray-600">{stats.comments.replied} auto-replied</p>
              </div>
              <span className="text-2xl font-bold text-green-600">{stats.comments.replied}</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Lead Summary</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium">New Leads</p>
                <p className="text-sm text-gray-600">Require attention</p>
              </div>
              <span className="text-2xl font-bold text-blue-600">{stats.leads.new}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
              <div>
                <p className="font-medium">Qualified</p>
                <p className="text-sm text-gray-600">Ready for follow-up</p>
              </div>
              <span className="text-2xl font-bold text-green-600">{stats.leads.qualified}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;



import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { commentService } from '../services/commentService';
import { leadService } from '../services/leadService';

const AgentDashboard = () => {
  const { currentTenant, user, permissions } = useAuth();
  const [stats, setStats] = useState({
    myComments: { total: 0, new: 0, replied: 0, pending: 0 },
    myLeads: { total: 0, new: 0, qualified: 0 },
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

      // Get only comments assigned to this agent
      const commentsRes = await commentService.getAll(tenantId, {}, true);
      const comments = commentsRes.comments || [];

      // Get leads assigned to this agent (if they have permission)
      let leads = [];
      if (permissions?.leads?.view) {
        try {
          const leadsRes = await leadService.getAll(tenantId);
          leads = (leadsRes.leads || []).filter(
            (lead) => lead.assignedTo?._id === user?.id || lead.assignedTo === user?.id
          );
        } catch (error) {
          console.error('Failed to load leads:', error);
        }
      }

      setStats({
        myComments: {
          total: comments.length,
          new: comments.filter((c) => c.status === 'new').length,
          replied: comments.filter((c) => c.isReplied).length,
          pending: comments.filter((c) => !c.isReplied && c.status !== 'resolved').length,
        },
        myLeads: {
          total: leads.length,
          new: leads.filter((l) => l.status === 'new').length,
          qualified: leads.filter((l) => l.status === 'qualified').length,
        },
      });
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Welcome back, {user?.firstName}! Here's your assigned work.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">My Comments</h3>
              <p className="text-3xl font-bold">{stats.myComments.total}</p>
            </div>
            <div className="text-4xl">💬</div>
          </div>
          <Link
            to="/comments?myComments=true"
            className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block"
          >
            View all →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">New Comments</h3>
              <p className="text-3xl font-bold text-blue-600">{stats.myComments.new}</p>
            </div>
            <div className="text-4xl">🔔</div>
          </div>
          <Link
            to="/comments?status=new&myComments=true"
            className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block"
          >
            View new →
          </Link>
        </div>

        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-gray-600 mb-2">Pending Replies</h3>
              <p className="text-3xl font-bold text-orange-600">{stats.myComments.pending}</p>
            </div>
            <div className="text-4xl">⏳</div>
          </div>
          <Link
            to="/comments?status=new&myComments=true"
            className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block"
          >
            View pending →
          </Link>
        </div>

        {permissions?.leads?.view && (
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-gray-600 mb-2">My Leads</h3>
                <p className="text-3xl font-bold">{stats.myLeads.total}</p>
              </div>
              <div className="text-4xl">🎯</div>
            </div>
            <Link to="/leads" className="text-indigo-600 hover:text-indigo-700 text-sm mt-4 block">
              View all →
            </Link>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <Link
          to="/comments?myComments=true"
          className="bg-gradient-to-r from-indigo-500 to-purple-600 p-6 rounded-lg shadow-lg text-white hover:shadow-xl transition"
        >
          <div className="text-4xl mb-4">💬</div>
          <h3 className="text-xl font-semibold mb-2">My Comments</h3>
          <p className="text-indigo-100">
            View and reply to comments assigned to you
          </p>
          <div className="mt-4 text-sm">
            <span className="bg-white bg-opacity-20 px-3 py-1 rounded">
              {stats.myComments.pending} pending
            </span>
          </div>
        </Link>

        {permissions?.leads?.view && (
          <Link
            to="/leads"
            className="bg-gradient-to-r from-green-500 to-teal-600 p-6 rounded-lg shadow-lg text-white hover:shadow-xl transition"
          >
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">My Leads</h3>
            <p className="text-green-100">
              Manage leads assigned to you
            </p>
            <div className="mt-4 text-sm">
              <span className="bg-white bg-opacity-20 px-3 py-1 rounded">
                {stats.myLeads.new} new
              </span>
            </div>
          </Link>
        )}
      </div>

      {/* Recent Activity Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Comment Activity</h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
              <div>
                <p className="font-medium">Total Assigned</p>
                <p className="text-sm text-gray-600">{stats.myComments.total} comments</p>
              </div>
              <span className="text-2xl font-bold text-indigo-600">{stats.myComments.total}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-green-50 rounded">
              <div>
                <p className="font-medium">Replied</p>
                <p className="text-sm text-gray-600">{stats.myComments.replied} completed</p>
              </div>
              <span className="text-2xl font-bold text-green-600">{stats.myComments.replied}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded">
              <div>
                <p className="font-medium">Pending</p>
                <p className="text-sm text-gray-600">Need attention</p>
              </div>
              <span className="text-2xl font-bold text-orange-600">{stats.myComments.pending}</span>
            </div>
          </div>
        </div>

        {permissions?.leads?.view && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Lead Summary</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium">Total Leads</p>
                  <p className="text-sm text-gray-600">Assigned to me</p>
                </div>
                <span className="text-2xl font-bold text-indigo-600">{stats.myLeads.total}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded">
                <div>
                  <p className="font-medium">New Leads</p>
                  <p className="text-sm text-gray-600">Require attention</p>
                </div>
                <span className="text-2xl font-bold text-blue-600">{stats.myLeads.new}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded">
                <div>
                  <p className="font-medium">Qualified</p>
                  <p className="text-sm text-gray-600">Ready for follow-up</p>
                </div>
                <span className="text-2xl font-bold text-green-600">{stats.myLeads.qualified}</span>
              </div>
            </div>
          </div>
        )}

        {!permissions?.leads?.view && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-xl font-semibold mb-4">Permission Info</h2>
            <div className="space-y-3">
              <div className="p-4 bg-blue-50 rounded">
                <p className="text-sm text-gray-700">
                  Your current role allows you to manage comments. Contact your administrator
                  if you need access to leads or other features.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentDashboard;



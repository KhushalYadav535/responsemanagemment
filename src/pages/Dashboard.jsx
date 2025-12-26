import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import TenantDashboard from './TenantDashboard';
import AgentDashboard from './AgentDashboard';
import SuperAdminDashboard from './SuperAdminDashboard';

const Dashboard = () => {
  const { currentTenant, isSuperAdmin, isAgent } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isSuperAdmin) {
      navigate('/super-admin/dashboard');
    }
  }, [isSuperAdmin, navigate]);

  // If super admin, show super admin dashboard
  if (isSuperAdmin) {
    return <SuperAdminDashboard />;
  }

  // If agent, show agent dashboard
  if (isAgent) {
    return <AgentDashboard />;
  }

  // Otherwise show tenant dashboard (for tenant_admin)
  return <TenantDashboard />;
};

export default Dashboard;


import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tenantService } from '../services/tenantService';
import { toast } from 'react-toastify';

const SelectTenant = () => {
  const { user, selectTenant, isSuperAdmin } = useAuth();
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Super admin goes directly to super admin dashboard
    if (isSuperAdmin) {
      navigate('/super-admin/dashboard');
      return;
    }
    loadTenants();
  }, [isSuperAdmin, navigate]);

  const loadTenants = async () => {
    try {
      const data = await tenantService.getAll();
      setTenants(isSuperAdmin ? data : (user?.tenants || []).map(t => t.tenant).filter(Boolean));
    } catch (error) {
      toast.error('Failed to load tenants');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTenant = (tenant) => {
    const tenantData = isSuperAdmin
      ? { id: tenant._id, tenant }
      : user.tenants.find(t => t.tenant._id === tenant._id || t.tenant === tenant._id);
    
    selectTenant(tenantData);
    navigate('/dashboard');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (tenants.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No tenants available</p>
          {isSuperAdmin && (
            <button
              onClick={() => navigate('/tenants/new')}
              className="text-indigo-600 hover:text-indigo-500"
            >
              Create a new tenant
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-2xl w-full">
        <h2 className="text-2xl font-bold text-center mb-8">Select a Workspace</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tenants.map((tenant, index) => {
            const tenantId = tenant._id || tenant.id || tenant.tenant?._id || tenant.tenant || index;
            const tenantName = tenant.name || tenant.tenant?.name || 'Unknown Tenant';
            return (
              <button
                key={tenantId}
                onClick={() => handleSelectTenant(tenant)}
                className="p-6 bg-white rounded-lg shadow hover:shadow-lg transition-shadow text-left"
              >
                <h3 className="text-lg font-semibold mb-2">
                  {tenantName}
                </h3>
                <p className="text-gray-600 text-sm">
                  {tenant.plan || tenant.tenant?.plan || 'Free Plan'}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SelectTenant;


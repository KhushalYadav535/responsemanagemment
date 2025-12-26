import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTenant, setCurrentTenant] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem('token');
      const savedTenantId = localStorage.getItem('currentTenantId');

      if (token) {
        try {
          // Always fetch fresh user data to get role and permissions
          const userData = await authService.getCurrentUser();
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
          
          if (savedTenantId && userData.tenants) {
            const tenant = userData.tenants.find(
              t => (t.tenant._id || t.tenant).toString() === savedTenantId.toString() && t.status === 'active'
            );
            if (tenant) {
              setCurrentTenant({ id: savedTenantId, ...tenant });
            }
          } else if (userData.tenants && userData.tenants.length > 0) {
            // Auto-select first active tenant if none selected
            const activeTenant = userData.tenants.find(t => t.status === 'active');
            if (activeTenant) {
              const tenantId = activeTenant.tenant._id || activeTenant.tenant;
              setCurrentTenant({ id: tenantId, ...activeTenant });
              localStorage.setItem('currentTenantId', tenantId.toString());
            }
          }
        } catch (error) {
          console.error('Error loading user data:', error);
          authService.logout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authService.login(email, password);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      
      // If tenant exists, auto-select it
      if (response.user.tenants && response.user.tenants.length > 0) {
        const activeTenant = response.user.tenants.find(t => t.status === 'active');
        if (activeTenant) {
          selectTenant({ id: activeTenant.tenant._id || activeTenant.tenant, ...activeTenant });
        }
      }
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      localStorage.setItem('token', response.token);
      localStorage.setItem('user', JSON.stringify(response.user));
      setUser(response.user);
      
      // Auto-select the created tenant
      if (response.tenant) {
        selectTenant({ id: response.tenant.id, tenant: response.tenant });
      } else if (response.user.tenants && response.user.tenants.length > 0) {
        const activeTenant = response.user.tenants.find(t => t.status === 'active');
        if (activeTenant) {
          selectTenant({ id: activeTenant.tenant._id || activeTenant.tenant, ...activeTenant });
        }
      }
      
      return response;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setCurrentTenant(null);
  };

  const selectTenant = (tenant) => {
    setCurrentTenant(tenant);
    localStorage.setItem('currentTenantId', tenant.id || tenant.tenant._id || tenant.tenant);
  };

  const updateUser = async () => {
    try {
      const userData = await authService.getCurrentUser();
      localStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
      return userData;
    } catch (error) {
      throw error;
    }
  };

  // Get current role and permissions for the selected tenant
  const getCurrentRole = () => {
    if (!user || !currentTenant) return null;
    const tenantMembership = user.tenants?.find(
      t => (t.tenant._id || t.tenant).toString() === (currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant)?.toString()
    );
    return tenantMembership?.role || null;
  };

  const getCurrentPermissions = () => {
    if (user?.userType === 'super_admin') {
      // Super admin has all permissions
      return {
        comments: { view: true, reply: true, delete: true, moderate: true },
        leads: { view: true, create: true, update: true, delete: true },
        team: { view: true, invite: true, remove: true, manageRoles: true },
        settings: { view: true, update: true },
        analytics: { view: true },
      };
    }
    if (user?.userType === 'tenant_admin') {
      // Tenant admin has all permissions for their tenant
      return {
        comments: { view: true, reply: true, delete: true, moderate: true },
        leads: { view: true, create: true, update: true, delete: true },
        team: { view: true, invite: true, remove: true, manageRoles: true },
        settings: { view: true, update: true },
        analytics: { view: true },
      };
    }
    // Agent permissions from role
    const role = getCurrentRole();
    return role?.permissions || {};
  };

  const value = {
    user,
    currentTenant,
    loading,
    login,
    register,
    logout,
    selectTenant,
    updateUser,
    isAuthenticated: !!user,
    isSuperAdmin: user?.userType === 'super_admin',
    isTenantAdmin: user?.userType === 'tenant_admin',
    isAgent: user?.userType === 'agent',
    currentRole: getCurrentRole(),
    permissions: getCurrentPermissions(),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};


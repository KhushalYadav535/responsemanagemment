import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { roleService } from '../services/roleService';
import { toast } from 'react-toastify';

const RolesManagement = () => {
  const { currentTenant, isTenantAdmin } = useAuth();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingRole, setEditingRole] = useState(null);

  useEffect(() => {
    if (currentTenant) {
      loadRoles();
    }
  }, [currentTenant]);

  const loadRoles = async () => {
    try {
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      const data = await roleService.getAll(tenantId);
      setRoles(data);
    } catch (error) {
      toast.error('Failed to load roles');
    } finally {
      setLoading(false);
    }
  };

  const handlePermissionUpdate = async (roleId, resource, action, value) => {
    try {
      const tenantId = currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant;
      const role = roles.find((r) => r._id === roleId);
      if (!role) return;

      const updatedPermissions = {
        ...role.permissions,
        [resource]: {
          ...role.permissions[resource],
          [action]: value,
        },
      };

      await roleService.update(tenantId, roleId, { permissions: updatedPermissions });
      toast.success('Permission updated successfully');
      loadRoles();
    } catch (error) {
      toast.error('Failed to update permission');
    }
  };

  if (loading) {
    return <div className="p-6">Loading...</div>;
  }

  if (!isTenantAdmin) {
    return (
      <div className="p-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-yellow-800">You don't have permission to manage roles.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Roles & Permissions</h1>
          <p className="text-gray-600 mt-1">Manage role permissions for your team</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {roles.map((role) => (
          <div key={role._id} className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="text-xl font-semibold">{role.name}</h3>
                <p className="text-sm text-gray-600">Level: {role.level}</p>
              </div>
              {role.isSystemRole && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  System Role
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Comments Permissions */}
              <div>
                <h4 className="font-medium mb-2">Comments</h4>
                <div className="space-y-2">
                  {['view', 'reply', 'delete', 'moderate'].map((action) => (
                    <label key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={role.permissions.comments[action] || false}
                        onChange={(e) =>
                          handlePermissionUpdate(role._id, 'comments', action, e.target.checked)
                        }
                        disabled={role.isSystemRole}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{action}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Leads Permissions */}
              <div>
                <h4 className="font-medium mb-2">Leads</h4>
                <div className="space-y-2">
                  {['view', 'create', 'update', 'delete'].map((action) => (
                    <label key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={role.permissions.leads[action] || false}
                        onChange={(e) =>
                          handlePermissionUpdate(role._id, 'leads', action, e.target.checked)
                        }
                        disabled={role.isSystemRole}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{action}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Team Permissions */}
              <div>
                <h4 className="font-medium mb-2">Team</h4>
                <div className="space-y-2">
                  {['view', 'invite', 'remove', 'manageRoles'].map((action) => (
                    <label key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={role.permissions.team[action] || false}
                        onChange={(e) =>
                          handlePermissionUpdate(role._id, 'team', action, e.target.checked)
                        }
                        disabled={role.isSystemRole}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{action.replace(/([A-Z])/g, ' $1')}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Settings Permissions */}
              <div>
                <h4 className="font-medium mb-2">Settings</h4>
                <div className="space-y-2">
                  {['view', 'update'].map((action) => (
                    <label key={action} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={role.permissions.settings[action] || false}
                        onChange={(e) =>
                          handlePermissionUpdate(role._id, 'settings', action, e.target.checked)
                        }
                        disabled={role.isSystemRole}
                        className="mr-2"
                      />
                      <span className="text-sm capitalize">{action}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Analytics Permissions */}
              <div>
                <h4 className="font-medium mb-2">Analytics</h4>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={role.permissions.analytics.view || false}
                      onChange={(e) =>
                        handlePermissionUpdate(role._id, 'analytics', 'view', e.target.checked)
                      }
                      disabled={role.isSystemRole}
                      className="mr-2"
                    />
                    <span className="text-sm">View</span>
                  </label>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RolesManagement;



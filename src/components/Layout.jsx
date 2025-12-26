import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Layout = ({ children }) => {
  const { user, currentTenant, logout, isSuperAdmin, isTenantAdmin, isAgent, permissions } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link to="/dashboard" className="text-xl font-bold text-indigo-600">
                ResponseMA
              </Link>
              {isSuperAdmin ? (
                <>
                  <Link
                    to="/super-admin/dashboard"
                    className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Super Admin
                  </Link>
                  <Link
                    to="/super-admin/tenants"
                    className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Tenants
                  </Link>
                  <Link
                    to="/super-admin/users"
                    className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    Users
                  </Link>
                  <Link
                    to="/super-admin/comments"
                    className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    All Comments
                  </Link>
                  <Link
                    to="/super-admin/leads"
                    className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    All Leads
                  </Link>
                </>
              ) : (
                currentTenant && (
                  <>
                    <Link
                      to="/dashboard"
                      className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Dashboard
                    </Link>
                    <Link
                      to="/inbox"
                      className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Inbox
                    </Link>
                    <Link
                      to="/posts"
                      className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                    >
                      Posts
                    </Link>
                    <Link
                      to={isAgent ? "/comments?myComments=true" : "/comments"}
                      className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                    >
                      {isAgent ? 'My Comments' : 'Comments'}
                    </Link>
                    {((permissions?.leads?.view) || isTenantAdmin || isSuperAdmin) && (
                      <Link
                        to="/leads"
                        className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                      >
                        Leads
                      </Link>
                    )}
                    {(isTenantAdmin || isSuperAdmin) && (
                      <>
                        <Link
                          to="/team"
                          className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Team
                        </Link>
                        <Link
                          to="/roles"
                          className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Roles
                        </Link>
                        <Link
                          to="/settings"
                          className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
                        >
                          Settings
                        </Link>
                      </>
                    )}
                  </>
                )
              )}
            </div>
            <div className="flex items-center space-x-4">
              {currentTenant && (
                <span className="text-sm text-gray-600">
                  {currentTenant.tenant?.name || currentTenant.name}
                </span>
              )}
              <span className="text-sm text-gray-600">
                {user?.firstName} {user?.lastName}
              </span>
              <button
                onClick={handleLogout}
                className="text-gray-700 hover:text-indigo-600 px-3 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
};

export default Layout;


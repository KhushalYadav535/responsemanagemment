import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import SelectTenant from './pages/SelectTenant';
import Dashboard from './pages/Dashboard';
import Comments from './pages/Comments';
import Leads from './pages/Leads';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import SuperAdminTenants from './pages/SuperAdminTenants';
import SuperAdminUsers from './pages/SuperAdminUsers';
import SuperAdminComments from './pages/SuperAdminComments';
import SuperAdminLeads from './pages/SuperAdminLeads';
import TeamManagement from './pages/TeamManagement';
import RolesManagement from './pages/RolesManagement';
import Settings from './pages/Settings';
import Inbox from './pages/Inbox';
import Posts from './pages/Posts';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/select-tenant"
            element={
              <ProtectedRoute>
                <SelectTenant />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Dashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/comments"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Comments />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/leads"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Leads />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/inbox"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Inbox />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/posts"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Posts />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <SuperAdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/tenants"
            element={
              <ProtectedRoute>
                <Layout>
                  <SuperAdminTenants />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/users"
            element={
              <ProtectedRoute>
                <Layout>
                  <SuperAdminUsers />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/comments"
            element={
              <ProtectedRoute>
                <Layout>
                  <SuperAdminComments />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/super-admin/leads"
            element={
              <ProtectedRoute>
                <Layout>
                  <SuperAdminLeads />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/team"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <TeamManagement />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/roles"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <RolesManagement />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute requireTenant>
                <Layout>
                  <Settings />
                </Layout>
              </ProtectedRoute>
            }
          />
        </Routes>
        <ToastContainer position="top-right" autoClose={3000} />
      </Router>
    </AuthProvider>
  );
}

export default App;

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="text-2xl font-bold text-indigo-600">ResponseMA</div>
            <div className="flex items-center space-x-4">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-gray-700 hover:text-indigo-600 px-4 py-2 rounded-md transition"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-extrabold text-gray-900 mb-6">
            Automate Your Social Media
            <span className="text-indigo-600"> Response Management</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Track Instagram and Facebook comments, analyze sentiment, send AI-powered auto-replies,
            and generate qualified leads—all in one powerful multi-tenant SaaS platform.
          </p>
          <div className="flex justify-center space-x-4">
            {!isAuthenticated && (
              <>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition shadow-lg"
                >
                  Start Free Trial
                </Link>
                <Link
                  to="/login"
                  className="bg-white text-indigo-600 px-8 py-3 rounded-lg text-lg font-semibold border-2 border-indigo-600 hover:bg-indigo-50 transition"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Everything You Need to Manage Social Media Engagement
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">AI-Powered Auto-Reply</h3>
            <p className="text-gray-600">
              Automatically respond to comments with intelligent, context-aware replies powered by
              advanced AI technology.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2">Sentiment Analysis</h3>
            <p className="text-gray-600">
              Analyze comment sentiment in real-time to understand customer feelings and prioritize
              responses.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2">Lead Generation</h3>
            <p className="text-gray-600">
              Automatically capture qualified leads from comments and track them through your sales
              pipeline.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">👥</div>
            <h3 className="text-xl font-semibold mb-2">Multi-Tenant Support</h3>
            <p className="text-gray-600">
              Manage multiple businesses from a single platform with complete data isolation and
              security.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">🔐</div>
            <h3 className="text-xl font-semibold mb-2">Role-Based Access</h3>
            <p className="text-gray-600">
              Customize roles and permissions for your team members with granular access control.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
            <div className="text-indigo-600 text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-semibold mb-2">Real-Time Processing</h3>
            <p className="text-gray-600">
              Process comments instantly with real-time syncing from Instagram and Facebook APIs.
            </p>
          </div>
        </div>
      </div>

      {/* Platform Support Section */}
      <div className="bg-indigo-600 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Works With Your Favorite Platforms</h2>
          <p className="text-xl mb-8 text-indigo-100">
            Seamlessly integrate with Instagram and Facebook to manage all your social media
            engagement in one place.
          </p>
          <div className="flex justify-center space-x-12 items-center">
            <div className="text-4xl font-bold">📷 Instagram</div>
            <div className="text-4xl">+</div>
            <div className="text-4xl font-bold">📘 Facebook</div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      {!isAuthenticated && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to Transform Your Social Media Management?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of businesses automating their social media responses today.
          </p>
          <Link
            to="/register"
            className="inline-block bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-indigo-700 transition shadow-lg"
          >
            Get Started for Free
          </Link>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-4">ResponseMA</h3>
            <p className="text-gray-400 mb-4">
              Multi-Tenant SaaS Platform for Social Media Engagement Management
            </p>
            <p className="text-gray-500 text-sm">© 2024 ResponseMA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;



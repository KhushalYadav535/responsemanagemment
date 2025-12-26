import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { tenantService } from '../services/tenantService';
import { toast } from 'react-toastify';

const Settings = () => {
  const { currentTenant, user, isTenantAdmin } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('general');
  const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

  const [formData, setFormData] = useState({
    // General Info
    name: '',
    email: '',
    phone: '',
    slug: '', // Tenant slug for unique webhook URLs
    
    // General Settings
    settings: {
      instagramEnabled: false,
      facebookEnabled: false,
      autoReplyEnabled: true,
      sentimentAnalysisEnabled: true,
      leadGenerationEnabled: true,
    },

    // Instagram Config
    instagramConfig: {
      appId: '',
      appSecret: '',
      accessToken: '',
      pageId: '',
    },

    // Facebook Config
    facebookConfig: {
      appId: '',
      appSecret: '',
      accessToken: '',
      pageId: '',
    },

    // AI Config
    aiConfig: {
      provider: 'openai',
      apiKey: '',
      model: '',
      temperature: 0.7,
    },
  });

  useEffect(() => {
    if (currentTenant && currentTenant.tenant?._id) {
      loadTenantData();
    }
  }, [currentTenant]);

  const loadTenantData = async () => {
    try {
      setLoading(true);
      const tenantId = currentTenant.tenant?._id || currentTenant.id;
      const tenant = await tenantService.getById(tenantId);

      // Store tenant slug for webhook URLs
      const tenantSlug = tenant.slug || currentTenant.tenant?.slug;

      setFormData({
        name: tenant.name || '',
        email: tenant.email || '',
        phone: tenant.phone || '',
        slug: tenantSlug || '',
        settings: {
          instagramEnabled: tenant.settings?.instagramEnabled || false,
          facebookEnabled: tenant.settings?.facebookEnabled || false,
          autoReplyEnabled: tenant.settings?.autoReplyEnabled !== false,
          sentimentAnalysisEnabled: tenant.settings?.sentimentAnalysisEnabled !== false,
          leadGenerationEnabled: tenant.settings?.leadGenerationEnabled !== false,
        },
        instagramConfig: {
          appId: tenant.instagramConfig?.appId || '',
          appSecret: tenant.instagramConfig?.appSecret || '',
          accessToken: tenant.instagramConfig?.accessToken || '',
          pageId: tenant.instagramConfig?.pageId || '',
        },
        facebookConfig: {
          appId: tenant.facebookConfig?.appId || '',
          appSecret: tenant.facebookConfig?.appSecret || '',
          accessToken: tenant.facebookConfig?.accessToken || '',
          pageId: tenant.facebookConfig?.pageId || '',
        },
        aiConfig: {
          provider: tenant.aiConfig?.provider || 'openai',
          apiKey: tenant.aiConfig?.apiKey || '',
          model: tenant.aiConfig?.model || '',
          temperature: tenant.aiConfig?.temperature || 0.7,
        },
      });
    } catch (error) {
      toast.error('Failed to load tenant settings');
      console.error('Error loading tenant:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (name.startsWith('settings.')) {
      const settingKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        settings: {
          ...prev.settings,
          [settingKey]: type === 'checkbox' ? checked : value,
        },
      }));
    } else if (name.startsWith('instagramConfig.')) {
      const configKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        instagramConfig: {
          ...prev.instagramConfig,
          [configKey]: value,
        },
      }));
    } else if (name.startsWith('facebookConfig.')) {
      const configKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        facebookConfig: {
          ...prev.facebookConfig,
          [configKey]: value,
        },
      }));
    } else if (name.startsWith('aiConfig.')) {
      const configKey = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        aiConfig: {
          ...prev.aiConfig,
          [configKey]: configKey === 'temperature' ? parseFloat(value) : value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!isTenantAdmin && user?.userType !== 'super_admin') {
      toast.error('Only tenant admin can update settings');
      return;
    }

    try {
      setSaving(true);
      const tenantId = currentTenant.tenant?._id || currentTenant.id;
      await tenantService.update(tenantId, formData);
      toast.success('Settings updated successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update settings');
      console.error('Error updating settings:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading settings...</div>
      </div>
    );
  }

  if (!isTenantAdmin && user?.userType !== 'super_admin') {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-bold mb-4">Access Denied</h2>
        <p className="text-gray-600">Only tenant administrators can access settings.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* n8n Webhook URLs Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-2">n8n Webhook URLs (for Facebook/Instagram Setup)</h3>
        <p className="text-sm text-gray-600 mb-4">
          <strong>Important:</strong> इन URLs को Facebook/Instagram App Dashboard में configure करें। 
          ये URLs n8n workflow को point करती हैं जो आपके backend को data forward करता है।
        </p>
        {!currentTenant && (
          <div className="text-sm text-red-600">No tenant selected.</div>
        )}
        {currentTenant && (
          <div className="space-y-4">
            {/* n8n Webhook URLs */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-blue-900 mb-3">Step 1: Copy n8n Webhook URLs</h4>
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="text-sm font-medium text-gray-800">Instagram n8n Webhook</div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">n8n</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      Copy this <strong>unique URL</strong> to Instagram App Dashboard. URL में tenant slug है जिससे tenant automatically identify हो जाएगा।
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs break-all bg-white px-3 py-2 rounded border border-blue-200">
                        {formData.slug 
                          ? `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/instagram?tenant=${formData.slug}`
                          : `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/instagram?tenant=TENANT_SLUG`
                        }
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          const url = formData.slug 
                            ? `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/instagram?tenant=${formData.slug}`
                            : `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/instagram`;
                          navigator.clipboard.writeText(url);
                          toast.success('Instagram n8n webhook URL copied!');
                        }}
                        className="px-3 py-2 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="text-sm font-medium text-gray-800">Facebook n8n Webhook</div>
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">n8n</span>
                    </div>
                    <div className="text-xs text-gray-500 mb-2">
                      Copy this <strong>unique URL</strong> to Facebook App Dashboard. URL में tenant slug है जिससे tenant automatically identify हो जाएगा।
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs break-all bg-white px-3 py-2 rounded border border-blue-200">
                        {formData.slug 
                          ? `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/facebook?tenant=${formData.slug}`
                          : `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/facebook?tenant=TENANT_SLUG`
                        }
                      </code>
                      <button
                        type="button"
                        onClick={() => {
                          const url = formData.slug 
                            ? `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/facebook?tenant=${formData.slug}`
                            : `${import.meta.env.VITE_N8N_URL || 'https://your-n8n-instance.com'}/webhook/facebook`;
                          navigator.clipboard.writeText(url);
                          toast.success('Facebook n8n webhook URL copied!');
                        }}
                        className="px-3 py-2 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
                      >
                        Copy
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
                <p className="text-xs text-yellow-800">
                  <strong>Note:</strong> {import.meta.env.VITE_N8N_URL ? '' : 'Please set VITE_N8N_URL in your .env file with your n8n instance URL'}
                  इन URLs को Facebook/Instagram App Dashboard → Webhooks section में paste करें।
                </p>
              </div>
            </div>

            {/* Backend Webhook URLs */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-gray-900 mb-3">Backend Webhook URLs (Internal)</h4>
              <p className="text-xs text-gray-600 mb-3">
                ये URLs n8n workflow internally use करता है (आपको manually configure करने की ज़रूरत नहीं है)
              </p>
              <div className="space-y-2">
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-1">Instagram Backend Webhook</div>
                  <code className="text-xs break-all bg-gray-100 px-2 py-1 rounded block">
                    {`${apiBase}/tenants/${currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant}/webhooks/instagram`}
                  </code>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-1">Facebook Backend Webhook</div>
                  <code className="text-xs break-all bg-gray-100 px-2 py-1 rounded block">
                    {`${apiBase}/tenants/${currentTenant.id || currentTenant.tenant?._id || currentTenant.tenant}/webhooks/facebook`}
                  </code>
                </div>
              </div>
            </div>

            {/* Connection Flow Diagram */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-green-900 mb-2">Connection Flow</h4>
              <div className="text-xs text-green-800 space-y-1">
                <div>1. Instagram/Facebook → n8n Webhook (above URLs)</div>
                <div>2. n8n → Processes data → Backend API (internal URLs)</div>
                <div>3. Backend → Database → Your Website Dashboard</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {['general', 'instagram', 'facebook', 'ai'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium ${
                  activeTab === tab
                    ? 'border-b-2 border-indigo-500 text-indigo-600'
                    : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)} Settings
              </button>
            ))}
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* General Settings Tab */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Company Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Company Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-4">Feature Toggles</h3>
                <div className="space-y-3">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="settings.instagramEnabled"
                      checked={formData.settings.instagramEnabled}
                      onChange={handleChange}
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Instagram Integration</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="settings.facebookEnabled"
                      checked={formData.settings.facebookEnabled}
                      onChange={handleChange}
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Facebook Integration</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="settings.autoReplyEnabled"
                      checked={formData.settings.autoReplyEnabled}
                      onChange={handleChange}
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Auto-Reply</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="settings.sentimentAnalysisEnabled"
                      checked={formData.settings.sentimentAnalysisEnabled}
                      onChange={handleChange}
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Sentiment Analysis</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="settings.leadGenerationEnabled"
                      checked={formData.settings.leadGenerationEnabled}
                      onChange={handleChange}
                      className="mr-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Enable Lead Generation</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Instagram Settings Tab */}
          {activeTab === 'instagram' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Instagram API Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    App ID
                  </label>
                  <input
                    type="text"
                    name="instagramConfig.appId"
                    value={formData.instagramConfig.appId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Instagram App ID"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    App Secret
                  </label>
                  <input
                    type="password"
                    name="instagramConfig.appSecret"
                    value={formData.instagramConfig.appSecret}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Instagram App Secret"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Access Token
                  </label>
                  <input
                    type="text"
                    name="instagramConfig.accessToken"
                    value={formData.instagramConfig.accessToken}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Access Token"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Page ID
                  </label>
                  <input
                    type="text"
                    name="instagramConfig.pageId"
                    value={formData.instagramConfig.pageId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Page ID"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Facebook Settings Tab */}
          {activeTab === 'facebook' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Facebook API Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    App ID
                  </label>
                  <input
                    type="text"
                    name="facebookConfig.appId"
                    value={formData.facebookConfig.appId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Facebook App ID"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    App Secret
                  </label>
                  <input
                    type="password"
                    name="facebookConfig.appSecret"
                    value={formData.facebookConfig.appSecret}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Facebook App Secret"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Access Token
                  </label>
                  <input
                    type="text"
                    name="facebookConfig.accessToken"
                    value={formData.facebookConfig.accessToken}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Access Token"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Page ID
                  </label>
                  <input
                    type="text"
                    name="facebookConfig.pageId"
                    value={formData.facebookConfig.pageId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter Page ID"
                  />
                </div>
              </div>
            </div>
          )}

          {/* AI Settings Tab */}
          {activeTab === 'ai' && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">AI Configuration</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    AI Provider
                  </label>
                  <select
                    name="aiConfig.provider"
                    value={formData.aiConfig.provider}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    API Key
                  </label>
                  <input
                    type="password"
                    name="aiConfig.apiKey"
                    value={formData.aiConfig.apiKey}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter API Key"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Model
                  </label>
                  <input
                    type="text"
                    name="aiConfig.model"
                    value={formData.aiConfig.model}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., gpt-4, claude-3-opus"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Temperature (0-1)
                  </label>
                  <input
                    type="number"
                    name="aiConfig.temperature"
                    value={formData.aiConfig.temperature}
                    onChange={handleChange}
                    min="0"
                    max="1"
                    step="0.1"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Settings;



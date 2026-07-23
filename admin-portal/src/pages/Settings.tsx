import { useState, useEffect } from 'react';
import { Save, Shield, Bell, User, Building, CreditCard, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';

export default function Settings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('store');
  const [settings, setSettings] = useState({
    storeName: 'MilletHarvest Official',
    supportEmail: 'support@milletharvest.com',
    storeDescription: 'Premium organic millets sourced directly from heritage farmers.',
    currency: 'INR (₹)',
    timezone: 'Asia/Kolkata (IST)',
    adminName: 'Admin User',
    adminEmail: 'admin@milletharvest.com',
    password: '',
    twoFactorAuth: false,
    emailNotifications: true,
    smsNotifications: false,
    orderAlerts: true,
    stockAlerts: true,
    billingName: 'MilletHarvest Pvt Ltd',
    taxId: 'GSTIN123456789',
    billingAddress: '123 Business Park, Mumbai',
  });

  useEffect(() => {
    async function fetchSettings() {
      const { data } = await supabase.from('storefront_content').select('content').eq('page_name', 'settings').single();
      if (data?.content) {
        setSettings((prev) => ({ ...prev, ...data.content }));
      }
      setLoading(false);
    }
    fetchSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setSettings(prev => ({ ...prev, [name]: checked }));
    } else {
      setSettings(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    try {
      const { data } = await supabase.from('storefront_content').select('id').eq('page_name', 'settings');
      
      let error;
      if (data && data.length > 0) {
        const res = await supabase.from('storefront_content').update({ content: settings }).eq('page_name', 'settings');
        error = res.error;
      } else {
        const res = await supabase.from('storefront_content').insert({ page_name: 'settings', content: settings });
        error = res.error;
      }

      if (error) throw error;
      alert('Settings saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'store', name: 'Store Details', icon: Building },
    { id: 'account', name: 'Account', icon: User },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'billing', name: 'Billing', icon: CreditCard },
  ];

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-sm text-gray-500">Manage your store preferences and account settings</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-4 min-h-[600px]">
          {/* Settings Nav */}
          <div className="border-r border-gray-100 p-6 space-y-1 bg-gray-50/50">
            {tabs.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-white text-emerald-600 shadow-sm border border-gray-100' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <tab.icon className="w-4 h-4" /> {tab.name}
              </button>
            ))}
          </div>

          {/* Settings Content */}
          <div className="md:col-span-3 p-8">
            {loading ? (
              <div className="flex items-center justify-center h-full text-gray-400">Loading settings...</div>
            ) : (
              <form className="space-y-6" onSubmit={handleSave}>
                {activeTab === 'store' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Store Information</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Store Name</label>
                        <input type="text" name="storeName" value={settings.storeName} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Support Email</label>
                        <input type="email" name="supportEmail" value={settings.supportEmail} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Store Description</label>
                        <textarea rows={3} name="storeDescription" value={settings.storeDescription} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"></textarea>
                      </div>
                      
                      <div className="col-span-2 pt-6 border-t border-gray-100">
                        <h3 className="text-sm font-bold text-gray-900 mb-4">Currency & Region</h3>
                      </div>
                      
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Base Currency</label>
                        <select name="currency" value={settings.currency} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none">
                          <option value="INR (₹)">INR (₹)</option>
                          <option value="USD ($)">USD ($)</option>
                          <option value="EUR (€)">EUR (€)</option>
                        </select>
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
                        <select name="timezone" value={settings.timezone} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 bg-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none">
                          <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST)</option>
                          <option value="America/New_York (EST)">America/New_York (EST)</option>
                          <option value="America/Los_Angeles (PST)">America/Los_Angeles (PST)</option>
                        </select>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'account' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Administrator Account</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Admin Name</label>
                        <input type="text" name="adminName" value={settings.adminName} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Admin Email</label>
                        <input type="email" name="adminEmail" value={settings.adminEmail} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'security' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Security Settings</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">New Password</label>
                        <input type="password" name="password" placeholder="••••••••" value={settings.password} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" />
                        <p className="text-xs text-gray-500 mt-2">Leave blank to keep current password.</p>
                      </div>
                      <div className="col-span-2 mt-4">
                        <label className="flex items-center gap-3 cursor-pointer">
                          <input type="checkbox" name="twoFactorAuth" checked={settings.twoFactorAuth} onChange={handleChange} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                          <span className="text-sm font-medium text-gray-700">Enable Two-Factor Authentication (2FA)</span>
                        </label>
                        <p className="text-xs text-gray-500 ml-8 mt-1">Require an SMS code during login for extra security.</p>
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'notifications' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Notification Preferences</h2>
                    <div className="space-y-4">
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" name="emailNotifications" checked={settings.emailNotifications} onChange={handleChange} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                        <span className="text-sm font-medium text-gray-700">Email Notifications</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" name="smsNotifications" checked={settings.smsNotifications} onChange={handleChange} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                        <span className="text-sm font-medium text-gray-700">SMS Notifications</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" name="orderAlerts" checked={settings.orderAlerts} onChange={handleChange} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                        <span className="text-sm font-medium text-gray-700">New Order Alerts</span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer">
                        <input type="checkbox" name="stockAlerts" checked={settings.stockAlerts} onChange={handleChange} className="w-5 h-5 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500" />
                        <span className="text-sm font-medium text-gray-700">Low Stock Alerts</span>
                      </label>
                    </div>
                  </>
                )}

                {activeTab === 'billing' && (
                  <>
                    <h2 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Billing Information</h2>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Legal Entity Name</label>
                        <input type="text" name="billingName" value={settings.billingName} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Tax ID / GSTIN</label>
                        <input type="text" name="taxId" value={settings.taxId} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all" required />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Registered Address</label>
                        <textarea rows={3} name="billingAddress" value={settings.billingAddress} onChange={handleChange} className="w-full border border-gray-200 rounded-lg px-4 py-2.5 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all"></textarea>
                      </div>
                    </div>
                  </>
                )}

                <div className="pt-8 flex justify-end">
                  <button type="submit" disabled={saving} className="bg-emerald-600 text-white px-6 py-2.5 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} 
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

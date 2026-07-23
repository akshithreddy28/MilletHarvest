import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { Package, Truck, User, Settings, Save, LogOut, XCircle, FileText, ChevronDown, ChevronUp } from 'lucide-react';

export default function Profile() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>({ full_name: '', phone: '', address: '' });
  const [orders, setOrders] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'orders' | 'settings'>('orders');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [expandedBill, setExpandedBill] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate('/login');
      } else {
        setUser(session.user);
        fetchOrders(session.user.id);
        fetchProfile(session.user.id);
      }
    });
  }, [navigate]);

  const fetchOrders = async (userId: string) => {
    const { data } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          quantity,
          price_at_time,
          products (
            name
          )
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (data) setOrders(data);
  };

  const fetchProfile = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (data) {
      setProfile({
        full_name: data.full_name || '',
        phone: data.phone || '',
        address: data.address || ''
      });
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    
    try {
      const updates = {
        id: user.id,
        full_name: profile.full_name,
        phone: profile.phone,
        address: profile.address,
        updated_at: new Date()
      };

      const { error } = await supabase.from('profiles').upsert(updates);
      if (error) throw error;
      
      setMessage('Profile updated successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      console.error(err);
      setMessage(err.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const { data, error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', orderId)
        .select();

      if (error) throw error;
      if (!data || data.length === 0) {
        throw new Error('Update failed. You might not have permission to modify this order.');
      }
      setOrders(orders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o));
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Could not cancel the order. Please try again.');
    }
  };

  const getEstimatedDelivery = (createdAt: string, status: string) => {
    if (status === 'cancelled') return 'Cancelled';
    if (status === 'delivered') return 'Delivered';
    const date = new Date(createdAt);
    date.setDate(date.getDate() + 5);
    return date.toLocaleDateString();
  };

  if (!user) return <div className="p-8 flex justify-center mt-32"><div className="w-8 h-8 border-4 border-[#2F5233] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-32 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-4">
        <div>
          <h1 className="text-4xl font-serif text-[#1A2E1D] mb-2">My Account</h1>
          <p className="text-[#4A4641] flex items-center gap-2">
            <User className="w-4 h-4" /> {user.email}
          </p>
        </div>
        <button 
          onClick={() => supabase.auth.signOut()}
          className="px-6 py-2 border-2 border-[#1A2E1D] text-[#1A2E1D] font-medium rounded-full hover:bg-[#1A2E1D] hover:text-white transition-colors flex items-center gap-2"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="w-full lg:w-64 shrink-0">
          <div className="bg-[#F9F7F3] rounded-3xl p-4 flex flex-col gap-2 border border-[#E8E2D2]">
            <button 
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                activeTab === 'orders' ? 'bg-[#2F5233] text-white shadow-md' : 'text-[#4A4641] hover:bg-white'
              }`}
            >
              <Package className="w-5 h-5" /> Order History
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl font-medium transition-all ${
                activeTab === 'settings' ? 'bg-[#2F5233] text-white shadow-md' : 'text-[#4A4641] hover:bg-white'
              }`}
            >
              <Settings className="w-5 h-5" /> Account Settings
            </button>
          </div>
        </div>

        <div className="flex-1">
          {activeTab === 'orders' && (
            <div>
              <h2 className="text-2xl font-serif text-[#1A2E1D] mb-6">Order History</h2>
              
              {orders.length === 0 ? (
                <div className="bg-[#F9F7F3] p-12 rounded-3xl border border-[#E8E2D2] text-center">
                  <Package className="w-16 h-16 text-[#2F5233] mx-auto mb-4 opacity-40" />
                  <p className="text-xl text-[#1A2E1D] font-serif mb-2">No orders yet</p>
                  <p className="text-[#4A4641] mb-6">When you place an order, it will appear here.</p>
                  <Link to="/shop" className="inline-block px-8 py-3 bg-[#2F5233] text-white rounded-full font-medium hover:bg-[#1A2E1D] transition-colors shadow-lg">
                    Start Shopping
                  </Link>
                </div>
              ) : (
                <div className="space-y-6">
                  {orders.map((order) => {
                    const isExpanded = expandedBill === order.id;
                    const canCancel = order.status === 'pending' || order.status === 'processing';
                    
                    return (
                      <div key={order.id} className="bg-white rounded-3xl border border-[#E8E2D2] overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6 sm:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                          <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-3 mb-3">
                              <span className="font-mono text-sm text-[#4A4641] bg-gray-100 px-2 py-1 rounded">#{order.id.slice(0, 8).toUpperCase()}</span>
                              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                                order.status === 'delivered' ? 'bg-green-100 text-green-800' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                order.status === 'shipped' ? 'bg-purple-100 text-purple-800' :
                                'bg-yellow-100 text-yellow-800'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 gap-4 text-sm text-[#4A4641] mb-2">
                              <div>
                                <span className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">Placed On</span>
                                {new Date(order.created_at).toLocaleDateString()}
                              </div>
                              <div>
                                <span className="block text-xs uppercase tracking-wider text-gray-400 font-semibold mb-1">Estimated Delivery</span>
                                {getEstimatedDelivery(order.created_at, order.status)}
                              </div>
                            </div>
                            <p className="font-bold text-xl text-[#1A2E1D] mt-4">Total: ₹{Number(order.total_amount).toFixed(2)}</p>
                          </div>
                          
                          <div className="flex flex-col gap-3 w-full sm:w-auto">
                            <Link 
                              to={`/tracking/${order.id}`}
                              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#1A2E1D] text-white rounded-full text-sm font-medium hover:bg-[#2F5233] transition-colors shadow-md"
                            >
                              <Truck className="w-4 h-4" /> Track Order
                            </Link>
                            
                            <div className="flex gap-2">
                              <button 
                                onClick={() => setExpandedBill(isExpanded ? null : order.id)}
                                className="flex-1 flex items-center justify-center gap-1 px-4 py-2 bg-white border border-[#E8E2D2] text-[#4A4641] rounded-full text-sm font-medium hover:bg-gray-50 transition-colors"
                              >
                                <FileText className="w-4 h-4" /> Bill {isExpanded ? <ChevronUp className="w-4 h-4"/> : <ChevronDown className="w-4 h-4"/>}
                              </button>
                              
                              {canCancel && (
                                <button 
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="flex-1 flex items-center justify-center gap-1 px-4 py-2 bg-red-50 text-red-600 rounded-full text-sm font-medium hover:bg-red-100 transition-colors"
                                >
                                  <XCircle className="w-4 h-4" /> Cancel
                                </button>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Bill Details Expandable Section */}
                        {isExpanded && (
                          <div className="border-t border-[#E8E2D2] bg-[#F9F7F3] p-6 sm:p-8">
                            <h3 className="text-lg font-serif text-[#1A2E1D] mb-4">Invoice Details</h3>
                            <div className="space-y-3">
                              {order.order_items?.map((item: any, i: number) => (
                                <div key={i} className="flex justify-between items-center text-sm">
                                  <div className="text-[#4A4641]">
                                    {item.products?.name || 'Product'} <span className="text-gray-400">x{item.quantity}</span>
                                  </div>
                                  <div className="font-medium text-[#1A2E1D]">
                                    ₹{(item.price_at_time * item.quantity).toFixed(2)}
                                  </div>
                                </div>
                              ))}
                            </div>
                            <div className="mt-6 pt-4 border-t border-[#E8E2D2] flex justify-between items-center">
                              <span className="font-medium text-[#4A4641]">Subtotal</span>
                              <span className="font-medium text-[#1A2E1D]">₹{(order.total_amount - 5).toFixed(2)}</span>
                            </div>
                            <div className="mt-2 flex justify-between items-center">
                              <span className="font-medium text-[#4A4641]">Shipping</span>
                              <span className="font-medium text-[#1A2E1D]">₹5.00</span>
                            </div>
                            <div className="mt-4 pt-4 border-t border-gray-300 flex justify-between items-center">
                              <span className="font-bold text-[#1A2E1D] text-lg">Total</span>
                              <span className="font-bold text-[#2F5233] text-lg">₹{Number(order.total_amount).toFixed(2)}</span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div>
              <h2 className="text-2xl font-serif text-[#1A2E1D] mb-6">Account Settings</h2>
              
              <div className="bg-white rounded-3xl border border-[#E8E2D2] p-8 shadow-sm">
                <form onSubmit={handleUpdateProfile} className="max-w-xl">
                  {message && (
                    <div className={`p-4 rounded-xl mb-6 text-sm font-medium ${message.includes('Error') ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-green-50 text-green-800 border border-green-200'}`}>
                      {message}
                    </div>
                  )}

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-[#1A2E1D] mb-2">Full Name</label>
                      <input 
                        type="text" 
                        value={profile.full_name}
                        onChange={e => setProfile({...profile, full_name: e.target.value})}
                        className="w-full bg-[#F9F7F3] border border-[#E8E2D2] rounded-xl px-4 py-3 text-[#1A2E1D] focus:border-[#2F5233] focus:ring-1 focus:ring-[#2F5233] outline-none transition-all"
                        placeholder="e.g. Jane Doe"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-[#1A2E1D] mb-2">Phone Number</label>
                      <input 
                        type="tel" 
                        value={profile.phone}
                        onChange={e => setProfile({...profile, phone: e.target.value})}
                        className="w-full bg-[#F9F7F3] border border-[#E8E2D2] rounded-xl px-4 py-3 text-[#1A2E1D] focus:border-[#2F5233] focus:ring-1 focus:ring-[#2F5233] outline-none transition-all"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-[#1A2E1D] mb-2">Shipping Address</label>
                      <textarea 
                        value={profile.address}
                        onChange={e => setProfile({...profile, address: e.target.value})}
                        rows={3}
                        className="w-full bg-[#F9F7F3] border border-[#E8E2D2] rounded-xl px-4 py-3 text-[#1A2E1D] focus:border-[#2F5233] focus:ring-1 focus:ring-[#2F5233] outline-none transition-all resize-none"
                        placeholder="Enter your full shipping address..."
                      />
                      <p className="text-xs text-[#4A4641] mt-2">This address will be used as default for your future orders.</p>
                    </div>

                    <button 
                      type="submit"
                      disabled={saving}
                      className="flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 bg-[#2F5233] text-white rounded-full font-medium hover:bg-[#1A2E1D] transition-colors shadow-md disabled:opacity-70"
                    >
                      {saving ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><Save className="w-4 h-4" /> Save Changes</>}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

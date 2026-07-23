import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Search, Mail, Phone, MoreVertical } from 'lucide-react';

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomers() {
      // Fetch from profiles directly
      const { data: profiles } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
      
      // Also fetch from orders to extract customer info from shipping_address (handles guest checkouts & RLS issues)
      const { data: orders } = await supabase.from('orders').select('user_id, shipping_address, created_at');
      
      const customerMap = new Map();
      
      if (profiles) {
        profiles.forEach(p => {
          customerMap.set(p.id, {
            id: p.id,
            full_name: p.full_name,
            email: p.email,
            phone: p.phone,
            created_at: p.created_at
          });
        });
      }

      if (orders) {
        orders.forEach(o => {
          const email = o.shipping_address?.email;
          if (email && !customerMap.has(email)) {
            customerMap.set(email, {
              id: o.user_id || `guest-${Math.random().toString(36).substr(2, 9)}`,
              full_name: o.shipping_address?.name || 'Guest User',
              email: email,
              phone: o.shipping_address?.phone || '',
              created_at: o.created_at
            });
          }
        });
      }

      setCustomers(Array.from(customerMap.values()).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      setLoading(false);
    }
    fetchCustomers();
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-sm text-gray-500">Manage your user base and view their activity</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 w-64 shadow-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search customers..." className="border-none focus:ring-0 outline-none text-sm w-full bg-transparent" />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Contact</th>
                <th className="px-6 py-4 font-medium">Joined Date</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500">Loading customers...</td>
                </tr>
              ) : customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-sm">
                        {customer.full_name?.charAt(0).toUpperCase() || 'U'}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">{customer.full_name || 'Unnamed User'}</div>
                        <div className="text-xs text-gray-500 font-mono">ID: {customer.id.slice(0,8)}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Mail className="w-3.5 h-3.5" /> {customer.email || 'No email'}
                      </div>
                      {customer.phone && (
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <Phone className="w-3.5 h-3.5" /> {customer.phone}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(customer.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                      Active
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-gray-400 hover:text-gray-900 p-2 transition-colors">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && !loading && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No customers found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

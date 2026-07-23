import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { TrendingUp, Users, ShoppingBag, DollarSign, Package } from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    activeCustomers: 0,
    recentOrders: [] as any[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboardData() {
      // Fetch all orders for aggregations
      const { data: allOrders } = await supabase.from('orders').select('total_amount, user_id, shipping_address');
      
      // Fetch recent 5 orders for the table
      const { data: recentOrders } = await supabase.from('orders').select('*, profiles(full_name)').order('created_at', { ascending: false }).limit(5);
      
      // Fetch product count
      const { count: productCount } = await supabase.from('products').select('*', { count: 'exact', head: true });
      
      // Calculate real total revenue
      const totalRevenue = allOrders?.reduce((sum, order) => sum + Number(order.total_amount || 0), 0) || 0;
      
      // Calculate active unique customers (by user_id or email from shipping address)
      const uniqueCustomers = new Set();
      allOrders?.forEach(order => {
        if (order.user_id) uniqueCustomers.add(order.user_id);
        else if (order.shipping_address?.email) uniqueCustomers.add(order.shipping_address.email);
      });

      setStats({
        totalRevenue: totalRevenue,
        totalOrders: allOrders?.length || 0,
        totalProducts: productCount || 0,
        activeCustomers: uniqueCustomers.size,
        recentOrders: recentOrders || []
      });
      
      setLoading(false);
    }
    fetchDashboardData();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  const statCards = [
    { title: 'Total Revenue', value: `₹${stats.totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`, icon: DollarSign, color: 'bg-emerald-100 text-emerald-600', trend: '+12.5%' },
    { title: 'Total Orders', value: stats.totalOrders.toString(), icon: ShoppingBag, color: 'bg-blue-100 text-blue-600', trend: '+5.2%' },
    { title: 'Total Products', value: stats.totalProducts.toString(), icon: Package, color: 'bg-purple-100 text-purple-600', trend: '0%' },
    { title: 'Active Customers', value: stats.activeCustomers.toString(), icon: Users, color: 'bg-orange-100 text-orange-600', trend: '+18.1%' },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <button className="bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 flex items-center gap-2 shadow-sm">
          Export Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="w-6 h-6" />
              </div>
              <span className={`text-sm font-medium ${stat.trend.startsWith('+') ? 'text-emerald-500' : 'text-gray-500'} flex items-center gap-1`}>
                {stat.trend} <TrendingUp className="w-3 h-3" />
              </span>
            </div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{stat.title}</h3>
            <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-lg font-bold text-gray-900">Recent Orders</h2>
          <button className="text-emerald-600 text-sm font-medium hover:text-emerald-700">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Amount</th>
                <th className="px-6 py-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {stats.recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">#{order.id.slice(0,8)}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{order.profiles?.full_name || 'Guest'}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{new Date(order.created_at).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">₹{Number(order.total_amount).toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      order.status === 'delivered' ? 'bg-emerald-100 text-emerald-700' :
                      order.status === 'shipped' ? 'bg-blue-100 text-blue-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
              {stats.recentOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">No recent orders.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

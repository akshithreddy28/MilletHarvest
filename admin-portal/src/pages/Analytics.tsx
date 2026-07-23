import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { BarChart3, TrendingUp, DollarSign, Calendar } from 'lucide-react';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Analytics() {
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  
  const [totalRevenue, setTotalRevenue] = useState(0);

  useEffect(() => {
    async function fetchAnalytics() {
      // 1. Fetch all orders
      const { data: orders } = await supabase.from('orders').select('*').order('created_at', { ascending: true });
      
      if (orders) {
        // Calculate total revenue
        const total = orders.reduce((sum, order) => sum + Number(order.total_amount || 0), 0);
        setTotalRevenue(total);

        // Group by Date for Revenue Chart (simplified to day)
        const dateGroups: Record<string, number> = {};
        const statusGroups: Record<string, number> = { pending: 0, processing: 0, shipped: 0, delivered: 0, cancelled: 0 };
        
        orders.forEach(order => {
          // Status grouping
          if (statusGroups[order.status] !== undefined) {
            statusGroups[order.status]++;
          } else {
             statusGroups[order.status] = 1;
          }

          // Date grouping
          const date = new Date(order.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!dateGroups[date]) dateGroups[date] = 0;
          dateGroups[date] += Number(order.total_amount || 0);
        });

        // Format for Recharts
        const revChart = Object.keys(dateGroups).map(date => ({
          name: date,
          revenue: dateGroups[date]
        }));
        setRevenueData(revChart.length > 0 ? revChart : [{name: 'Today', revenue: total}]); // fallback if only 1 day

        const statChart = Object.keys(statusGroups).filter(k => statusGroups[k] > 0).map(status => ({
          name: status.charAt(0).toUpperCase() + status.slice(1),
          value: statusGroups[status]
        }));
        setStatusData(statChart);
      }

      // 2. Fetch top products (this usually requires querying order_items, but we'll mock it based on products if order_items is empty, or fetch order_items)
      const { data: orderItems } = await supabase.from('order_items').select('product_id, quantity, products(name)');
      if (orderItems && orderItems.length > 0) {
        const prodGroups: Record<string, {name: string, count: number}> = {};
        orderItems.forEach(item => {
          if (!item.products) return;
          const pid = item.product_id;
          if (!prodGroups[pid]) prodGroups[pid] = { name: item.products.name, count: 0 };
          prodGroups[pid].count += item.quantity;
        });
        
        const sortedProds = Object.values(prodGroups).sort((a, b) => b.count - a.count).slice(0, 5);
        setTopProducts(sortedProds);
      } else {
        // Real data: if no orders exist, products have 0 sales
        const { data: prods } = await supabase.from('products').select('name').limit(5);
        if (prods) {
          setTopProducts(prods.map(p => ({ name: p.name, count: 0 })));
        }
      }

      setLoading(false);
    }
    fetchAnalytics();
  }, []);

  if (loading) return <div className="p-8 text-gray-400">Loading analytics engine...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-emerald-600" /> Analytics Dashboard
          </h1>
          <p className="text-gray-500">Track your store's performance and customer behavior.</p>
        </div>
        <button className="flex items-center gap-2 bg-white border border-gray-200 px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm transition-colors">
          <Calendar className="w-4 h-4" /> Last 30 Days
        </button>
      </div>

      {/* Top Metric */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-8 text-white shadow-lg flex items-center justify-between">
        <div>
          <p className="text-emerald-100 font-medium mb-1">Total Period Revenue</p>
          <h2 className="text-4xl font-bold flex items-center gap-2">
            ₹{totalRevenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
          </h2>
        </div>
        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center backdrop-blur-sm border border-white/20">
          <TrendingUp className="w-8 h-8 text-white" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Trend Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-gray-400" /> Revenue Trend
          </h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dx={-10} tickFormatter={(val) => `₹${val}`} />
                <RechartsTooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value}`, 'Revenue']}
                />
                <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Order Status Breakdown */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Order Status</h3>
          <div className="h-64 flex items-center justify-center">
            {statusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-gray-400">No orders yet.</p>
            )}
          </div>
        </div>

        {/* Top Selling Products */}
        <div className="lg:col-span-3 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-900 mb-6">Top Selling Products</h3>
          <div className="h-80">
            {topProducts.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topProducts} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{ fill: '#6b7280' }} />
                  <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fill: '#374151', fontWeight: 500 }} width={150} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f9fafb' }}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={24} name="Units Sold" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400">Not enough data to display top products.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

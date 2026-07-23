import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Truck, CheckCircle2, Clock, Search, Filter, Printer } from 'lucide-react';
import { generateAWB, getInitialTimeline, progressTimeline } from '@/lib/logistics';

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();

    // Setup Supabase Realtime subscription
    const subscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, _payload => {
        fetchOrders(); // Re-fetch on any change
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchOrders = async () => {
    const { data } = await supabase
      .from('orders')
      .select('*, profiles(full_name, email)')
      .order('created_at', { ascending: false });
    
    if (data) setOrders(data);
    setLoading(false);
  };

  const updateOrderStatus = async (order: any, status: string) => {
    let updates: any = { status };

    // If moving from pending -> processing, generate Shiprocket AWB
    if (status === 'processing') {
      const shipment = await generateAWB('shiprocket');
      updates = {
        ...updates,
        tracking_id: shipment.tracking_id,
        awb_number: shipment.awb_number,
        courier_name: shipment.courier_name,
        shipping_timeline: getInitialTimeline()
      };
      alert(`[Shiprocket Mock] Generated AWB: ${shipment.awb_number}`);
    }

    // If moving from processing -> shipped, update timeline
    if (status === 'shipped' && order.shipping_timeline) {
      updates.shipping_timeline = progressTimeline(order.shipping_timeline, 'Shipped');
    }
    
    // If moving to delivered
    if (status === 'delivered' && order.shipping_timeline) {
       // First progress to Out for Delivery, then Delivered
       let tl = progressTimeline(order.shipping_timeline, 'Out for Delivery');
       tl = progressTimeline(tl, 'Delivered');
       updates.shipping_timeline = tl;
    }

    await supabase.from('orders').update(updates).eq('id', order.id);
    fetchOrders();
  };

  const printLabel = (order: any) => {
    const printWindow = window.open('', '', 'width=600,height=400');
    if (!printWindow) return;
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Shipping Label - ${order.id}</title>
          <link href="https://fonts.googleapis.com/css2?family=Libre+Barcode+39&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
          <style>
            @page { margin: 0; size: 4in 6in; }
            body { 
              font-family: 'Inter', sans-serif; 
              margin: 0; 
              padding: 0;
              background: #fff;
              color: #000;
              width: 4in;
              height: 6in;
              box-sizing: border-box;
            }
            .label-container {
              width: 100%;
              height: 100%;
              border: 2px solid #000;
              box-sizing: border-box;
              display: flex;
              flex-direction: column;
            }
            .row {
              display: flex;
              border-bottom: 2px solid #000;
              width: 100%;
            }
            .row:last-child {
              border-bottom: none;
            }
            .col {
              display: flex;
              flex-direction: column;
              padding: 8px;
              border-right: 2px solid #000;
            }
            .col:last-child {
              border-right: none;
            }
            .text-xs { font-size: 8px; font-weight: 600; text-transform: uppercase; margin-bottom: 2px; }
            .text-sm { font-size: 10px; }
            .text-md { font-size: 12px; }
            .text-lg { font-size: 14px; font-weight: 700; }
            .text-xl { font-size: 24px; font-weight: 800; }
            .barcode { 
              font-family: 'Libre Barcode 39', cursive; 
              font-size: 48px; 
              text-align: center;
              margin: 4px 0;
            }
            .barcode-text {
              font-size: 12px;
              font-weight: 600;
              text-align: center;
              letter-spacing: 2px;
            }
            .routing-box {
              background: #000;
              color: #fff;
              font-size: 32px;
              font-weight: 800;
              display: flex;
              align-items: center;
              justify-content: center;
              width: 60px;
            }
            .qr-code {
              width: 80px;
              height: 80px;
              background-image: url('https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${order.tracking_id || order.id}');
              background-size: cover;
            }
            .font-bold { font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="label-container">
            <!-- Header Row -->
            <div class="row" style="height: 60px;">
              <div class="col" style="flex: 1; justify-content: center;">
                <div class="text-xl">SHIPROCKET</div>
                <div class="text-xs">PRIORITY SURFACE</div>
              </div>
              <div class="col routing-box">
                ${order.shipping_address?.zip ? order.shipping_address.zip.substring(0, 2) : 'MH'}
              </div>
            </div>

            <!-- Addresses Row -->
            <div class="row" style="flex: 1;">
              <!-- To Address -->
              <div class="col" style="flex: 2;">
                <div class="text-xs">SHIP TO:</div>
                <div class="text-lg mb-1">${order.profiles?.full_name || 'Valued Customer'}</div>
                <div class="text-md font-bold mb-1">${order.shipping_address?.phone || 'No Phone Number'}</div>
                <div class="text-md leading-relaxed">
                  ${order.shipping_address?.street || '123 Main St'}<br/>
                  ${order.shipping_address?.city || 'City'}, ${order.shipping_address?.state || 'State'}<br/>
                  <span class="text-lg">${order.shipping_address?.zip || '000000'}</span>
                </div>
              </div>
              <!-- From Address & QR -->
              <div class="col" style="flex: 1; align-items: center; justify-content: space-between;">
                <div style="width: 100%">
                  <div class="text-xs">FROM:</div>
                  <div class="text-sm font-bold">MilletHarvest</div>
                  <div class="text-xs">
                    Warehouse 4<br/>
                    Industrial Area<br/>
                    Delhi, 110020
                  </div>
                </div>
                <div class="qr-code mt-2"></div>
              </div>
            </div>

            <!-- Order Details Row -->
            <div class="row">
              <div class="col" style="flex: 1;">
                <div class="text-xs">ORDER ID</div>
                <div class="text-md font-bold">#${order.id.split('-')[0].toUpperCase()}</div>
              </div>
              <div class="col" style="flex: 1;">
                <div class="text-xs">DATE</div>
                <div class="text-md font-bold">${new Date(order.created_at).toLocaleDateString()}</div>
              </div>
              <div class="col" style="flex: 1;">
                <div class="text-xs">WEIGHT</div>
                <div class="text-md font-bold">0.5 KG</div>
              </div>
              <div class="col" style="flex: 1;">
                <div class="text-xs">TOTAL</div>
                <div class="text-md font-bold">₹${Number(order.total_amount).toFixed(2)}</div>
              </div>
            </div>

            <!-- Primary Barcode Row -->
            <div class="row" style="padding: 20px 0; flex-direction: column; align-items: center; justify-content: center; border-bottom: 4px solid #000;">
              <div class="text-xs mb-2">AWB TRACKING NUMBER</div>
              <div class="barcode">*${order.awb_number || 'PENDING'}*</div>
              <div class="barcode-text">${order.awb_number || 'PENDING'}</div>
            </div>

            <!-- Footer Details -->
            <div class="row" style="flex-direction: column; padding: 12px;">
              <div class="text-xs mb-1">COURIER ASSIGNED</div>
              <div class="text-lg">${order.courier_name || 'Delhivery Surface'}</div>
              <div class="text-sm mt-2" style="text-align: center; margin-top: auto;">
                <strong>Do not staple on barcode</strong>
              </div>
            </div>
          </div>
          <script>
            setTimeout(() => {
              window.print();
              window.close();
            }, 1000);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'shipped': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">Manage and fulfill customer orders</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-lg px-3 py-1.5 w-64 shadow-sm">
            <Search className="w-4 h-4 text-gray-400" />
            <input type="text" placeholder="Search orders..." className="border-none focus:ring-0 outline-none text-sm w-full bg-transparent" />
          </div>
          <button className="flex items-center gap-2 px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-medium">Order ID</th>
                <th className="px-6 py-4 font-medium">Customer</th>
                <th className="px-6 py-4 font-medium">Date</th>
                <th className="px-6 py-4 font-medium">Total</th>
                <th className="px-6 py-4 font-medium">Status</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">Loading orders...</td>
                </tr>
              ) : orders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <span className="font-mono text-xs font-medium text-gray-900">#{order.id.slice(0, 8)}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium text-gray-900">{order.profiles?.full_name || 'Guest'}</div>
                    <div className="text-xs text-gray-500">{order.profiles?.email || order.shipping_address?.email}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(order.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    ₹{Number(order.total_amount).toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {order.status === 'pending' && (
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => updateOrderStatus(order, 'cancelled')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => updateOrderStatus(order, 'processing')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-md hover:bg-blue-100 transition"
                          title="Generate Shiprocket AWB"
                        >
                          <Clock className="w-3.5 h-3.5" /> Generate AWB
                        </button>
                      </div>
                    )}
                    {order.status === 'processing' && (
                      <div className="flex justify-end gap-2">
                        <button 
                          onClick={() => updateOrderStatus(order, 'cancelled')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition"
                        >
                          Cancel
                        </button>
                        <button 
                          onClick={() => updateOrderStatus(order, 'shipped')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-emerald-50 text-emerald-600 rounded-md hover:bg-emerald-100 transition"
                        >
                          <Truck className="w-3.5 h-3.5" /> Ship
                        </button>
                      </div>
                    )}
                    {order.status === 'shipped' && (
                      <button 
                        onClick={() => updateOrderStatus(order, 'delivered')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-gray-900 text-white rounded-md hover:bg-gray-800 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mark Delivered
                      </button>
                    )}
                    {order.awb_number && (
                      <button 
                        onClick={() => printLabel(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-gray-200 text-gray-700 rounded-md hover:bg-gray-50 transition"
                      >
                        <Printer className="w-3.5 h-3.5" /> Label
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {orders.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

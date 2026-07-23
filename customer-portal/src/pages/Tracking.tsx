import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Package, Truck, CheckCircle2, MapPin, ArrowLeft } from 'lucide-react';

export default function Tracking() {
  const { orderId } = useParams();
  const id = orderId;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrder();

    // Setup Supabase Realtime subscription for live tracking
    const subscription = supabase
      .channel('public:orders')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` }, (payload) => {
        console.log('Live tracking update received!', payload);
        setOrder(payload.new);
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [id]);

  const fetchOrder = async () => {
    if (!id) return;
    const { data } = await supabase.from('orders').select('*').eq('id', id).single();
    if (data) setOrder(data);
    setLoading(false);
  };

  if (loading) {
    return <div className="min-h-screen pt-32 pb-20 bg-[#F9F7F3] flex justify-center"><div className="animate-pulse">Loading tracking details...</div></div>;
  }

  if (!order) {
    return (
      <div className="min-h-screen pt-32 pb-20 bg-[#F9F7F3] text-center px-4">
        <h1 className="text-3xl font-serif text-[#1A2E1D] mb-4">Order Not Found</h1>
        <Link to="/profile" className="text-[#2F5233] underline">Return to Profile</Link>
      </div>
    );
  }

  // Fallback timeline if the order was created before we added shipping_timeline or if it's an empty array
  const timeline = (order.shipping_timeline && order.shipping_timeline.length > 0) ? order.shipping_timeline : [
    { status: 'Order Placed', timestamp: order.created_at, completed: true },
    { status: 'Packed', timestamp: null, completed: false },
    { status: 'Shipped', timestamp: null, completed: false },
    { status: 'Out for Delivery', timestamp: null, completed: false },
    { status: 'Delivered', timestamp: null, completed: false }
  ];

  return (
    <div className="min-h-screen pt-32 pb-20 bg-[#F9F7F3]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        <Link to="/profile" className="inline-flex items-center gap-2 text-[#4A4641] hover:text-[#1A2E1D] mb-8 transition-colors text-sm font-medium">
          <ArrowLeft className="w-4 h-4" /> Back to Profile
        </Link>

        <div className="bg-white rounded-3xl border border-[#E8E2D2] overflow-hidden shadow-sm">
          {/* Header */}
          <div className="p-8 border-b border-[#E8E2D2] bg-gray-50/50">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
              <div>
                <h1 className="text-2xl font-serif text-[#1A2E1D] mb-1">Track Your Order</h1>
                <p className="font-mono text-sm text-[#4A4641]">Order #{order.id.toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-[#4A4641] mb-1">Estimated Delivery</p>
                <p className="font-medium text-[#1A2E1D]">
                  {order.status === 'delivered' ? 'Delivered' : 
                   order.status === 'cancelled' ? 'Cancelled' : 
                   'Arriving in 3-5 business days'}
                </p>
              </div>
            </div>
          </div>

          {/* Logistics Info */}
          {(order.tracking_id || order.awb_number) && (
            <div className="px-8 py-4 bg-emerald-50 border-b border-emerald-100 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <p className="text-xs text-emerald-800 uppercase tracking-widest font-semibold mb-1">Logistics Partner</p>
                <p className="text-emerald-900 font-medium flex items-center gap-2">
                  <Truck className="w-4 h-4" /> {order.courier_name || 'Shiprocket Partner'}
                </p>
              </div>
              <div>
                <p className="text-xs text-emerald-800 uppercase tracking-widest font-semibold mb-1">Tracking ID / AWB</p>
                <p className="text-emerald-900 font-mono font-medium">{order.tracking_id} / {order.awb_number}</p>
              </div>
            </div>
          )}

          {/* Timeline */}
          <div className="p-8">
            <div className="relative">
              {/* Vertical line connecting nodes */}
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-[#E8E2D2]"></div>

              <div className="space-y-12">
                {timeline.map((step: any, index: number) => {
                  const Icon = 
                    step.status === 'Order Placed' ? Package :
                    step.status === 'Packed' ? Package :
                    step.status === 'Shipped' ? Truck :
                    step.status === 'Out for Delivery' ? MapPin : CheckCircle2;

                  return (
                    <div key={index} className="relative flex items-start gap-6">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 border-4 border-white ${
                        step.completed ? 'bg-[#2F5233] text-white' : 'bg-[#E8E2D2] text-[#4A4641]'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="pt-2">
                        <h3 className={`font-medium text-lg ${step.completed ? 'text-[#1A2E1D]' : 'text-[#4A4641] opacity-60'}`}>
                          {step.status}
                        </h3>
                        {step.timestamp && (
                          <p className="text-sm text-[#4A4641] mt-1">
                            {new Date(step.timestamp).toLocaleString()}
                          </p>
                        )}
                        {!step.completed && index > 0 && timeline[index-1].completed && (
                          <p className="text-sm text-[#2F5233] mt-1 italic animate-pulse">In Progress...</p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}

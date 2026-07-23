import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, ArrowRight, ArrowLeft, CreditCard, Lock, ShoppingBag } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { sendOrderReceiptEmail } from '@/lib/emailService';
import { useCart } from '../components/CartContext';

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, clearCart } = useCart();
  const [formData, setFormData] = useState({ name: '', email: '', address: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [paymentData, setPaymentData] = useState({ card: '', expiry: '', cvv: '' });
  const [processingState, setProcessingState] = useState<'idle' | 'processing' | 'success'>('idle');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setUser(session.user);
        
        // Fetch saved profile details
        supabase.from('profiles').select('*').eq('id', session.user.id).single()
          .then(({ data }) => {
            if (data) {
              setFormData({
                name: data.full_name || '',
                email: session.user.email || '',
                phone: data.phone || '',
                address: data.address || ''
              });
            } else {
              setFormData(prev => ({ ...prev, email: session.user.email || '' }));
            }
          });
      }
    });
  }, []);

  if (cart.length === 0) {
    return (
      <div className="p-24 flex flex-col items-center justify-center text-center min-h-[60vh] bg-[#F9F7F3]">
        <ShoppingBag className="w-16 h-16 text-[#2F5233] opacity-20 mb-6" />
        <h2 className="text-2xl font-serif text-[#1A2E1D] mb-4">Your cart is empty</h2>
        <p className="text-[#4A4641] mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/shop" className="px-8 py-3 bg-[#1A2E1D] text-white rounded-full font-medium hover:bg-[#2F5233] transition-colors shadow-lg">
          Return to Shop
        </Link>
      </div>
    );
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  const shipping = subtotal > 50 ? 0 : 5.00;
  const total = subtotal + shipping;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setProcessingState('processing');

    try {
      // Simulate payment gateway delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      setProcessingState('success');
      await new Promise(resolve => setTimeout(resolve, 800)); // Pause for success state

      // 1. Create order record
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: user?.id || null, // null for guest checkout
          total_amount: total,
          status: 'pending',
          shipping_address: formData
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 2. Create order item records for all items in the cart
      const orderItems = cart.map((item) => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price_at_time: item.product.price
      }));

      const { error: itemError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemError) throw itemError;

      // 3. Send automated email receipt (Mock)
      await sendOrderReceiptEmail(formData.email, {
        id: order.id,
        name: formData.name,
        total: total,
      });

      // Navigate to tracking
      clearCart();
      navigate(`/tracking/${order.id}`);
    } catch (error) {
      console.error('Checkout error:', error);
      alert('There was an error processing your order.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#F9F7F3] min-h-screen py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm font-medium text-[#4A4641] hover:text-[#1A2E1D] mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Product
        </button>
        
        <h1 className="text-3xl font-serif text-[#1A2E1D] mb-8">Secure Checkout</h1>
        
        <div className="grid md:grid-cols-3 gap-12">
          {/* Form */}
          <div className="md:col-span-2 bg-white rounded-3xl p-8 border border-[#E8E2D2] shadow-sm">
            <h2 className="text-lg font-medium mb-6 flex items-center gap-2"><ShieldCheck className="w-5 h-5 text-[#2F5233]" /> Shipping Information</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-[#4A4641] mb-2">Full Name</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-[#F9F7F3] border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none" />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block text-sm font-medium text-[#4A4641] mb-2">Email Address</label>
                  <input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-[#F9F7F3] border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-[#4A4641] mb-2">Phone Number</label>
                  <input required type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-[#F9F7F3] border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none" />
                </div>
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-[#4A4641] mb-2">Complete Address</label>
                  <textarea required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} rows={3} className="w-full bg-[#F9F7F3] border border-transparent rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none"></textarea>
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#E8E2D2]">
                <h2 className="text-lg font-medium mb-6 flex items-center gap-2"><CreditCard className="w-5 h-5 text-[#2F5233]" /> Payment Details</h2>
                <div className="bg-[#F9F7F3] p-6 rounded-2xl border border-[#E8E2D2] space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#4A4641] mb-2">Card Number</label>
                    <div className="relative">
                      <input required type="text" maxLength={19} placeholder="0000 0000 0000 0000" value={paymentData.card} onChange={e => {
                        const val = e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim();
                        setPaymentData({...paymentData, card: val});
                      }} className="w-full bg-white border border-[#E8E2D2] rounded-xl pl-10 pr-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none font-mono" />
                      <CreditCard className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-[#4A4641] mb-2">Expiry Date</label>
                      <input required type="text" maxLength={5} placeholder="MM/YY" value={paymentData.expiry} onChange={e => {
                        let val = e.target.value.replace(/\D/g, '');
                        if (val.length >= 2) val = val.substring(0,2) + '/' + val.substring(2,4);
                        setPaymentData({...paymentData, expiry: val});
                      }} className="w-full bg-white border border-[#E8E2D2] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none font-mono" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#4A4641] mb-2">CVV</label>
                      <input required type="password" maxLength={4} placeholder="•••" value={paymentData.cvv} onChange={e => setPaymentData({...paymentData, cvv: e.target.value.replace(/\D/g, '')})} className="w-full bg-white border border-[#E8E2D2] rounded-xl px-4 py-3 focus:ring-2 focus:ring-[#2F5233] outline-none font-mono tracking-widest" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[#4A4641] mt-4 bg-white p-3 rounded-lg border border-[#E8E2D2]">
                    <Lock className="w-4 h-4 text-[#2F5233]" />
                    Payments are securely processed and encrypted.
                  </div>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-[#1A2E1D] text-white py-4 rounded-xl font-medium hover:bg-[#2F5233] transition-colors flex items-center justify-center gap-2 mt-8 disabled:opacity-80 relative overflow-hidden"
              >
                {processingState === 'processing' ? (
                   <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Processing Payment...</>
                ) : processingState === 'success' ? (
                   <><ShieldCheck className="w-5 h-5 text-green-400" /> Payment Successful!</>
                ) : (
                   <>Pay ₹{total.toFixed(2)} <ArrowRight className="w-4 h-4" /></>
                )}
              </button>
            </form>
          </div>

          {/* Summary */}
          <div className="md:col-span-1">
            <div className="bg-white rounded-3xl p-6 border border-[#E8E2D2] shadow-sm sticky top-28">
              <h2 className="text-lg font-medium mb-6 text-[#1A2E1D]">Order Summary</h2>
              
              <div className="space-y-4 mb-6 pb-6 border-b border-[#E8E2D2]">
                {cart.map((item, index) => (
                  <div key={`${item.product.id}-${index}`} className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl bg-[#F9F7F3] flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#E8E2D2]">
                      {item.product.image_url ? (
                        <img src={item.product.image_url} alt={item.product.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-[8px] font-serif text-[#2F5233]/40">Milleta</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-sm text-[#1A2E1D] line-clamp-1">{item.product.name}</h3>
                      <p className="text-xs text-[#4A4641] mt-1">Qty: {item.quantity}</p>
                      <p className="text-sm font-medium mt-1 text-[#2F5233]">₹{(item.product.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 text-sm mb-6 pb-6 border-b border-[#E8E2D2]">
                <div className="flex justify-between">
                  <span className="text-[#4A4641]">Subtotal</span>
                  <span className="font-medium text-[#1A2E1D]">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#4A4641]">Shipping</span>
                  <span className="font-medium text-[#1A2E1D]">₹{shipping.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex justify-between items-end">
                <span className="text-[#1A2E1D] font-medium text-lg">Total</span>
                <span className="text-3xl font-serif text-[#1A2E1D]">₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

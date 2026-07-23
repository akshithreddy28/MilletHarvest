import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Star, ShoppingBag, Leaf, ShieldCheck, Check, ShoppingCart } from 'lucide-react';
import { useCart } from '../components/CartContext';

export default function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [reviews, setReviews] = useState<any[]>([]);
  const [user, setUser] = useState<any>(null);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const avgRating = reviews.length > 0 
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length 
    : 0;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user || null);
    });

    async function fetchProductAndReviews() {
      setLoading(true);
      const { data, error } = await supabase.from('products').select('*, categories(name)').eq('id', id).single();
      if (!error && data) {
        setProduct(data);
      }
      
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select('*, profiles(full_name)')
        .eq('product_id', id)
        .order('created_at', { ascending: false });
      
      if (reviewsData) setReviews(reviewsData);
      
      setLoading(false);
    }
    if (id) fetchProductAndReviews();
  }, [id]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return alert('Please login to leave a review.');
    if (newReview.rating === 0) return alert('Please select a rating.');
    
    setSubmittingReview(true);
    try {
      const { data, error } = await supabase.from('reviews').insert({
        product_id: id,
        user_id: user.id,
        rating: newReview.rating,
        comment: newReview.comment
      }).select('*, profiles(full_name)').single();
      
      if (error) throw error;
      if (data) {
        setReviews([data, ...reviews]);
        setNewReview({ rating: 0, comment: '' });
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Error submitting review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading premium product...</div>;
  }

  if (!product) {
    return <div className="min-h-screen flex items-center justify-center text-xl">Product not found.</div>;
  }

  return (
    <div className="bg-[#F9F7F3] min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-[#4A4641] hover:text-[#2F5233] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Shop
        </Link>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square bg-[#E8E2D2] rounded-3xl overflow-hidden flex items-center justify-center relative">
              {product.images && product.images[activeImageIndex] ? (
                <img src={product.images[activeImageIndex]} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-[#2F5233]/20 font-serif text-5xl">Milleta.</span>
              )}
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img: string, i: number) => (
                  <div 
                    key={i} 
                    onClick={() => setActiveImageIndex(i)}
                    className={`aspect-square bg-[#E8E2D2] rounded-xl cursor-pointer hover:ring-2 transition-all overflow-hidden flex items-center justify-center ${activeImageIndex === i ? 'ring-2 ring-[#2F5233]' : 'ring-transparent'}`}
                  >
                    <img src={img} alt={`Gallery ${i}`} className="w-full h-full object-cover opacity-90 hover:opacity-100" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            {product.categories?.name && (
              <span className="text-sm font-medium tracking-widest text-[#2F5233] uppercase mb-2">
                {product.categories.name}
              </span>
            )}
            <h1 className="text-4xl md:text-5xl font-serif text-[#1A2E1D] mb-4">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-medium text-[#1A2E1D]">₹{Number(product.price).toFixed(2)}</span>
              {reviews.length > 0 && (
                <>
                  <div className="h-6 w-px bg-[#E8E2D2]" />
                  <div className="flex items-center gap-1">
                    <Star className="w-5 h-5 fill-[#D3C8B4] text-[#D3C8B4]" />
                    <span className="font-medium text-[#1A2E1D] ml-1">{avgRating.toFixed(1)}</span>
                    <span className="text-sm text-[#4A4641] ml-1">({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})</span>
                  </div>
                </>
              )}
            </div>

            <p className="text-lg text-[#4A4641] leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Quick Benefits */}
            <div className="grid grid-cols-2 gap-4 mb-8 py-6 border-y border-[#E8E2D2]">
              <div className="flex items-center gap-3">
                <Leaf className="w-5 h-5 text-[#2F5233]" />
                <span className="text-sm font-medium text-[#1A2E1D]">100% Organic</span>
              </div>
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-[#2F5233]" />
                <span className="text-sm font-medium text-[#1A2E1D]">Sustainably Sourced</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-[#2F5233]" />
                <span className="text-sm font-medium text-[#1A2E1D]">Gluten Free</span>
              </div>
              <div className="flex items-center gap-3">
                <Check className="w-5 h-5 text-[#2F5233]" />
                <span className="text-sm font-medium text-[#1A2E1D]">Rich in Fiber</span>
              </div>
            </div>

            {/* Add to Cart Actions */}
            <div className="flex gap-4 mb-12">
              <div className="flex items-center border border-[#1A2E1D] rounded-full overflow-hidden w-32 bg-white">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 hover:bg-[#F9F7F3] transition-colors">-</button>
                <input type="number" value={quantity} readOnly className="w-full text-center bg-transparent border-none focus:ring-0 outline-none font-medium" />
                <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 hover:bg-[#F9F7F3] transition-colors">+</button>
              </div>
              <button 
                onClick={() => {
                  addToCart(product, quantity);
                  // Optional: maybe show a success toast here
                }}
                className="flex-1 bg-white border-2 border-[#1A2E1D] text-[#1A2E1D] rounded-full flex items-center justify-center gap-2 font-medium text-lg hover:bg-[#F9F7F3] transition-all hover:-translate-y-1"
              >
                <ShoppingCart className="w-5 h-5" /> Add to Cart
              </button>
              <button 
                onClick={() => {
                  addToCart(product, quantity);
                  navigate('/checkout');
                }}
                className="flex-1 bg-[#1A2E1D] text-white rounded-full flex items-center justify-center gap-2 font-medium text-lg hover:bg-[#2F5233] transition-all hover:shadow-xl hover:-translate-y-1"
              >
                <ShoppingBag className="w-5 h-5" /> Buy Now
              </button>
            </div>

            {/* Accordion Info */}
            <div className="space-y-4">
              <details className="group border border-[#E8E2D2] rounded-2xl bg-white [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex items-center justify-between p-6 font-medium cursor-pointer">
                  Nutrition Facts
                  <span className="transition group-open:rotate-180">
                    <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                  </span>
                </summary>
                <div className="p-6 pt-0 text-[#4A4641] leading-relaxed">
                  High in protein, fiber, and essential minerals. Zero cholesterol and low glycemic index.
                </div>
              </details>
              
              <details className="group border border-[#E8E2D2] rounded-2xl bg-white [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex items-center justify-between p-6 font-medium cursor-pointer">
                  Shipping & Returns
                  <span className="transition group-open:rotate-180">
                    <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
                  </span>
                </summary>
                <div className="p-6 pt-0 text-[#4A4641] leading-relaxed">
                  Free shipping on orders over ₹50. We accept returns within 30 days of purchase for unopened items.
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-24 pt-16 border-t border-[#E8E2D2]">
          <h2 className="text-3xl font-serif text-[#1A2E1D] mb-12 text-center">Customer Reviews</h2>
          
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
            {/* Form */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-3xl p-6 border border-[#E8E2D2] shadow-sm sticky top-28">
                <h3 className="text-xl font-serif text-[#1A2E1D] mb-4">Write a Review</h3>
                {!user ? (
                  <div className="text-center py-6 bg-[#F9F7F3] rounded-2xl">
                    <p className="text-[#4A4641] mb-4 text-sm">Please log in to share your experience.</p>
                    <Link to="/login" className="inline-block px-6 py-2 bg-[#1A2E1D] text-white rounded-full text-sm font-medium hover:bg-[#2F5233]">Log In</Link>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitReview} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-[#4A4641] mb-2">Rating</label>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button 
                            key={star} 
                            type="button" 
                            onClick={() => setNewReview({...newReview, rating: star})}
                            className="focus:outline-none transition-transform hover:scale-110"
                          >
                            <Star className={`w-6 h-6 ${star <= newReview.rating ? 'fill-[#D3C8B4] text-[#D3C8B4]' : 'text-gray-300'}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-[#4A4641] mb-2">Your Review (Optional)</label>
                      <textarea 
                        value={newReview.comment}
                        onChange={e => setNewReview({...newReview, comment: e.target.value})}
                        rows={4}
                        className="w-full bg-[#F9F7F3] border border-[#E8E2D2] rounded-xl px-4 py-3 text-[#1A2E1D] focus:border-[#2F5233] focus:ring-1 focus:ring-[#2F5233] outline-none transition-all resize-none text-sm"
                        placeholder="What did you like about this product?"
                      />
                    </div>
                    <button 
                      type="submit" 
                      disabled={submittingReview}
                      className="w-full bg-[#2F5233] text-white py-3 rounded-full font-medium hover:bg-[#1A2E1D] transition-colors disabled:opacity-70 text-sm flex items-center justify-center gap-2"
                    >
                      {submittingReview ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"/> : 'Submit Review'}
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* List */}
            <div className="md:col-span-2 space-y-6">
              {reviews.length === 0 ? (
                <div className="text-center py-12 text-[#4A4641] bg-white rounded-3xl border border-[#E8E2D2]">
                  No reviews yet. Be the first to share your thoughts!
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="bg-white p-6 rounded-3xl border border-[#E8E2D2] shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <div className="font-medium text-[#1A2E1D]">{review.profiles?.full_name || 'Anonymous User'}</div>
                        <div className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString()}</div>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star key={star} className={`w-4 h-4 ${star <= review.rating ? 'fill-[#D3C8B4] text-[#D3C8B4]' : 'text-gray-200'}`} />
                        ))}
                      </div>
                    </div>
                    {review.comment && (
                      <p className="text-[#4A4641] text-sm leading-relaxed">{review.comment}</p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Link, useSearchParams } from 'react-router-dom';
import { Filter, Star, ShoppingCart, ArrowRight } from 'lucide-react';

type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  stock: number; // Updated to match schema
  images?: string[]; // Updated to match schema
};

type Category = {
  id: string;
  name: string;
  description: string;
  image_url: string; // The admin portal saves Tailwind classes (bg-[#...]) or URLs here
};

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [animationKey, setAnimationKey] = useState(0); 
  
  const categoryFilter = searchParams.get('category');
  const searchQuery = searchParams.get('search');

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      
      // Fetch Categories
      const { data: catData } = await supabase.from('categories').select('*');
      if (catData) setCategories(catData);

      // Fetch Products
      let query = supabase.from('products').select('*');
      
      if (categoryFilter) {
        query = query.eq('category_id', categoryFilter);
      }
      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }
      
      const { data, error } = await query;
      
      if (error) {
        console.error('Error fetching products:', error);
      } else {
        setProducts(data || []);
      }
      
      setLoading(false);
      setAnimationKey(prev => prev + 1);
    }

    fetchData();
  }, [categoryFilter, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 mt-10">
      {/* Category Header Section */}
      <div className="mb-16 animate-fade-in-up">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-serif text-[#1A2E1D] mb-4">Shop by Category</h1>
          <p className="text-lg text-[#4A4641] max-w-2xl mx-auto font-light">
            Explore our diverse range of premium millet products, carefully categorized for your kitchen.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {categories.map((cat, index) => {
            const isBgClass = cat.image_url?.startsWith('bg-');
            return (
              <button 
                key={cat.id} 
                onClick={() => setSearchParams(prev => { 
                  const newParams = new URLSearchParams(prev);
                  if (newParams.get('category') === cat.id) {
                    newParams.delete('category'); 
                  } else {
                    newParams.set('category', cat.id); 
                  }
                  return newParams;
                })}
                className={`group relative flex flex-col h-[350px] rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border-4 text-left w-full ${categoryFilter === cat.id ? 'border-[#2F5233]' : 'border-transparent hover:border-[#E8E2D2]'}`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className={`absolute inset-0 ${isBgClass ? cat.image_url : 'bg-[#E8E2D2]'} opacity-50 transition-opacity duration-500 flex items-center justify-center ${categoryFilter === cat.id ? 'opacity-80' : 'group-hover:opacity-100'}`}>
                  {!isBgClass && cat.image_url ? (
                    <img src={cat.image_url} alt={cat.name} className="absolute inset-0 w-full h-full object-cover mix-blend-overlay" />
                  ) : null}
                  <span className="text-[#1A2E1D]/10 font-serif text-5xl">Milleta</span>
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                
                <div className="relative z-20 mt-auto p-8 flex flex-col">
                  <h2 className="text-2xl font-serif text-white mb-2">{cat.name}</h2>
                  <p className="text-white/80 mb-4 font-light leading-relaxed line-clamp-2">
                    {cat.description}
                  </p>
                  <div className="mt-auto inline-flex items-center gap-2 text-white font-medium group-hover:gap-4 transition-all">
                    {categoryFilter === cat.id ? 'Viewing Category' : `Explore ${cat.name}`} <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 animate-fade-in-up">
        <div>
          <h1 className="text-4xl md:text-5xl font-serif text-[#1A2E1D] mb-4 flex items-center gap-4">
            {categoryFilter 
              ? categories.find(c => c.id === categoryFilter)?.name 
              : searchQuery 
                ? `Search: "${searchQuery}"` 
                : 'All Products'}
            
            {(categoryFilter || searchQuery) && (
              <button 
                onClick={() => setSearchParams({})}
                className="text-sm font-sans bg-[#F9F7F3] text-[#4A4641] px-4 py-1.5 rounded-full hover:bg-[#E8E2D2] transition-colors"
              >
                Clear Filters
              </button>
            )}
          </h1>
          <p className="text-lg text-[#4A4641] max-w-2xl">
            {searchQuery ? `Showing results for "${searchQuery}"` : 'Premium, organic millets sourced directly from our heritage farmers.'}
          </p>
        </div>
        <div className="flex gap-4 mt-6 md:mt-0">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E8E2D2] rounded-lg shadow-sm hover:bg-[#F9F7F3] transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
          <select className="px-4 py-2 bg-white border border-[#E8E2D2] rounded-lg shadow-sm hover:bg-[#F9F7F3] transition-colors outline-none focus:border-[#2F5233]">
            <option>Sort by: Featured</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Main Product Grid */}
      <div className="flex-1" key={animationKey}>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 animate-pulse">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white p-4 rounded-2xl h-96">
                <div className="bg-[#E8E2D2] h-48 rounded-xl mb-4"></div>
                <div className="bg-[#E8E2D2] h-6 rounded w-3/4 mb-2"></div>
                <div className="bg-[#E8E2D2] h-4 rounded w-1/2 mb-4"></div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-[#E8E2D2] animate-fade-in-up">
            <p className="text-lg text-[#4A4641]">No products found matching your criteria.</p>
            <button 
              onClick={() => setSearchParams({})}
              className="mt-4 px-6 py-2 bg-[#2F5233] text-white rounded-lg hover:bg-[#1A2E1D] transition-colors"
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product, index) => (
              <Link 
                to={`/product/${product.id}`} 
                key={product.id} 
                className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-transparent hover:border-[#E8E2D2] animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
              >
                <div className="relative aspect-square overflow-hidden bg-[#F9F7F3] p-6">
                  {/* Image Rendering */}
                  {product.images && product.images[0] ? (
                    <img src={product.images[0]} alt={product.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="absolute inset-0 bg-[#E8E2D2]/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                      <span className="text-[#2F5233]/30 font-serif text-3xl">Milleta.</span>
                    </div>
                  )}
                  {product.stock < 20 && product.stock > 0 && (
                    <span className="absolute top-4 left-4 bg-[#D9534F] text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider z-10">
                      Low Stock
                    </span>
                  )}
                  {product.stock === 0 && (
                    <span className="absolute top-4 left-4 bg-gray-900 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider z-10">
                      Out of Stock
                    </span>
                  )}
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <div className="flex items-center gap-1 mb-2">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-3 h-3 fill-[#D3C8B4] text-[#D3C8B4]" />
                    ))}
                    <span className="text-xs text-[#4A4641] ml-1">(24)</span>
                  </div>
                  <h3 className="text-lg font-serif font-medium text-[#1A2E1D] mb-1 line-clamp-1">{product.name}</h3>
                  <p className="text-sm text-[#4A4641] line-clamp-2 mb-4 flex-grow">{product.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <span className="text-xl font-medium text-[#2F5233]">₹{Number(product.price).toFixed(2)}</span>
                    <button className="w-10 h-10 rounded-full bg-[#E8E2D2] flex items-center justify-center text-[#1A2E1D] group-hover:bg-[#2F5233] group-hover:text-white transition-colors">
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { Link, useNavigate } from 'react-router-dom';
import { Leaf, Search, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useCart } from '../CartContext';

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { totalItems } = useCart();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  return (
    <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${isScrolled || isSearchOpen ? 'bg-white/95 backdrop-blur-lg border-b border-[#E8E2D2]' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        <div className="flex justify-between items-center h-20 relative z-10">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group" onClick={() => setIsSearchOpen(false)}>
              <div className="w-10 h-10 bg-[#2F5233] rounded-full flex items-center justify-center group-hover:scale-105 transition-transform">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-serif font-bold text-[#1A2E1D]">MilletHarvest</span>
            </Link>
            <nav className="hidden md:flex gap-6">
              <Link to="/shop" className="text-sm font-medium text-[#4A4641] hover:text-[#2F5233] transition-colors">Shop</Link>
              <Link to="/story" className="text-sm font-medium text-[#4A4641] hover:text-[#2F5233] transition-colors">Our Story</Link>
              <Link to="/recipes" className="text-sm font-medium text-[#4A4641] hover:text-[#2F5233] transition-colors">Recipes</Link>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="p-2 text-[#4A4641] hover:text-[#2F5233] transition-colors"
            >
              {isSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
            </button>
            <Link to={user ? "/profile" : "/login"} className="p-2 text-[#4A4641] hover:text-[#2F5233] transition-colors">
              {user ? (
                <div className="w-7 h-7 bg-[#2F5233] rounded-full flex items-center justify-center text-white text-xs font-bold">
                  {user.email?.charAt(0).toUpperCase()}
                </div>
              ) : (
                <User className="w-5 h-5" />
              )}
            </Link>
            <Link to="/checkout" className="p-2 text-[#4A4641] hover:text-[#2F5233] transition-colors relative group">
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 bg-[#2F5233] text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white group-hover:border-[#F9F7F3] transition-colors">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
        
        {/* Search Overlay */}
        <div className={`absolute top-20 left-0 w-full bg-white border-b border-[#E8E2D2] transition-all duration-300 origin-top ${isSearchOpen ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0 pointer-events-none'}`}>
          <div className="py-6 px-4 sm:px-6 lg:px-8">
            <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A4641] w-5 h-5" />
              <input 
                type="text" 
                autoFocus={isSearchOpen}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for millets, flours, or ready-to-cook items..." 
                className="w-full bg-[#F9F7F3] border border-[#E8E2D2] rounded-full py-4 pl-12 pr-4 outline-none focus:border-[#2F5233] transition-colors text-[#1A2E1D]"
              />
              <button 
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-[#2F5233] text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-[#1A2E1D] transition-colors"
              >
                Search
              </button>
            </form>
          </div>
        </div>
      </div>
    </header>
  );
}

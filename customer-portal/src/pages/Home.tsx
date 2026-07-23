import { Link } from 'react-router-dom';
import { ArrowRight, Leaf, ShieldCheck, Sun, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function Home() {
  const [content, setContent] = useState<any>({
    hero_title: 'Ancient Grains.',
    hero_subtitle: 'Modern Vitality.',
    hero_description: 'Rediscover the nutritional powerhouse of millets. Sourced directly from heritage farmers, brought to your table with uncompromised quality.'
  });

  useEffect(() => {
    supabase
      .from('storefront_content')
      .select('content')
      .eq('page_name', 'home')
      .single()
      .then(({ data }) => {
        if (data?.content) setContent(data.content);
      });
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[#1A2E1D]">
          <img src="https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&q=80" alt="Harvest" className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1A2E1D]/80 to-[#1A2E1D]/90" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto flex flex-col items-center">
          <span className="text-[#E8E2D2] text-sm md:text-base font-semibold tracking-[0.2em] uppercase mb-6 drop-shadow-md">
            100% Organic & Sustainably Farmed
          </span>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-white mb-8 leading-[1.1] tracking-tight">
            {content.hero_title}<br />
            <span className="italic text-[#E8E2D2]/90">{content.hero_subtitle}</span>
          </h1>
          <p className="text-lg md:text-xl text-[#E8E2D2]/80 max-w-2xl mb-12 font-light">
            {content.hero_description}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Link 
              to="/shop" 
              className="px-8 py-4 bg-[#E8E2D2] text-[#1A2E1D] rounded-full font-medium text-lg hover:bg-white hover:scale-105 transition-all duration-300 shadow-xl flex items-center justify-center gap-2"
            >
              Shop the Harvest <ArrowRight className="w-5 h-5" />
            </Link>
            <Link 
              to="/story" 
              className="px-8 py-4 bg-transparent border border-white/30 text-white rounded-full font-medium text-lg hover:bg-white/10 transition-all duration-300 backdrop-blur-sm"
            >
              Our Story
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Badges */}
      <section className="bg-[#2F5233] py-10 border-y border-[#1A2E1D]/10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-x divide-white/10">
            <div className="flex flex-col items-center gap-3">
              <Leaf className="w-8 h-8 text-[#E8E2D2]" />
              <span className="text-sm font-medium text-white tracking-wide">Certified Organic</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-[#E8E2D2]" />
              <span className="text-sm font-medium text-white tracking-wide">Quality Assured</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <Sun className="w-8 h-8 text-[#E8E2D2]" />
              <span className="text-sm font-medium text-white tracking-wide">Sun-Dried</span>
            </div>
            <div className="flex flex-col items-center gap-3">
              <Star className="w-8 h-8 text-[#E8E2D2]" />
              <span className="text-sm font-medium text-white tracking-wide">Premium Grade</span>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories (Apple Style Cards) */}
      <section className="py-24 bg-[#F9F7F3]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif text-[#1A2E1D] mb-4">Explore by Category</h2>
            <p className="text-[#4A4641] max-w-2xl mx-auto">Discover our curated selection of premium millets tailored to your culinary needs.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Link to="/shop?category=whole-grains" className="group relative h-[450px] rounded-3xl overflow-hidden bg-[#E8E2D2] flex flex-col justify-end p-8 transition-transform hover:-translate-y-2 hover:shadow-2xl bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80')" }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
              <div className="relative z-20">
                <h3 className="text-3xl font-serif text-white mb-2">Whole Grains</h3>
                <p className="text-white/80 mb-6 font-light">Unprocessed, fiber-rich goodness.</p>
                <span className="inline-flex items-center gap-2 text-white font-medium group-hover:gap-4 transition-all">
                  Shop Now <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
            
            <Link to="/shop?category=flours" className="group relative h-[450px] rounded-3xl overflow-hidden bg-[#D3C8B4] flex flex-col justify-end p-8 transition-transform hover:-translate-y-2 hover:shadow-2xl bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80')" }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
              <div className="relative z-20">
                <h3 className="text-3xl font-serif text-white mb-2">Flours</h3>
                <p className="text-white/80 mb-6 font-light">Stone-ground for perfect baking.</p>
                <span className="inline-flex items-center gap-2 text-white font-medium group-hover:gap-4 transition-all">
                  Shop Now <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </Link>

            <Link to="/shop?category=ready-to-cook" className="group relative h-[450px] rounded-3xl overflow-hidden bg-[#C2B7A3] flex flex-col justify-end p-8 transition-transform hover:-translate-y-2 hover:shadow-2xl bg-cover bg-center" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&q=80')" }}>
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
              <div className="relative z-20">
                <h3 className="text-3xl font-serif text-white mb-2">Ready to Cook</h3>
                <p className="text-white/80 mb-6 font-light">Quick, healthy meals in minutes.</p>
                <span className="inline-flex items-center gap-2 text-white font-medium group-hover:gap-4 transition-all">
                  Shop Now <ArrowRight className="w-5 h-5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Millets? Story Section */}
      <section className="py-24 bg-white border-y border-[#E8E2D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <h2 className="text-4xl md:text-5xl font-serif text-[#1A2E1D] leading-tight">
                Nutrition that respects <br/><span className="italic text-[#2F5233]">the earth.</span>
              </h2>
              <p className="text-lg text-[#4A4641] leading-relaxed">
                Unlike water-intensive crops, millets thrive in arid conditions, making them the ultimate climate-smart food. They require zero synthetic fertilizers and enrich the soil they grow in.
              </p>
              <p className="text-lg text-[#4A4641] leading-relaxed">
                Packed with protein, dietary fiber, and essential minerals like Iron and Calcium, they are a staple that heals both the body and the planet.
              </p>
              <div className="pt-4">
                <Link to="/story" className="inline-flex items-center gap-2 text-[#2F5233] font-bold text-lg hover:gap-4 transition-all border-b-2 border-[#2F5233] pb-1">
                  Read our full story <ArrowRight className="w-5 h-5" />
                </Link>
              </div>
            </div>
            <div className="relative">
              {/* Decorative shapes to act as premium imagery placeholder */}
              <div className="aspect-square bg-[#E8E2D2] rounded-full absolute -top-8 -right-8 w-64 h-64 blur-3xl opacity-50" />
              <div className="aspect-square bg-[#2F5233] rounded-3xl overflow-hidden relative shadow-2xl p-8 flex flex-col justify-between">
                 <div className="text-white/90 text-2xl font-serif italic mb-8">"Switching to MilletHarvest was the best decision for my family's health and our environmental footprint."</div>
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center text-white font-bold">SA</div>
                    <div>
                      <div className="text-white font-medium">Sarah Anderson</div>
                      <div className="text-white/60 text-sm">Verified Buyer</div>
                    </div>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-[#1A2E1D] text-center px-4">
        <h2 className="text-4xl md:text-6xl font-serif text-white mb-8">Ready to transform your diet?</h2>
        <p className="text-xl text-[#E8E2D2]/80 max-w-2xl mx-auto mb-12">
          Join thousands of mindful eaters who have made the switch to premium, organic ancient grains.
        </p>
        <Link 
          to="/shop" 
          className="inline-flex px-10 py-5 bg-white text-[#1A2E1D] rounded-full font-bold text-xl hover:bg-[#E8E2D2] hover:scale-105 transition-all duration-300 shadow-2xl items-center gap-3"
        >
          Shop Now <ArrowRight className="w-6 h-6" />
        </Link>
      </section>
    </div>
  );
}

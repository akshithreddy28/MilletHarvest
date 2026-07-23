import { Droplet, Leaf, Sun, Wind } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export default function OurStory() {
  const [content, setContent] = useState<any>({
    hero_title: 'Our Roots',
    hero_description: 'Born from a deep respect for the land and a passion for ancestral nourishment.',
    mission_title: 'The Milleta Mission',
    mission_content: 'We believe that the future of food lies in our past. For thousands of years, millets sustained entire civilizations. Today, as our climate changes and our bodies demand cleaner nutrition, these resilient grains are more important than ever. Our mission is to bring these ancient superfoods back to the modern table while empowering the heritage farmers who grow them.'
  });

  useEffect(() => {
    supabase
      .from('storefront_content')
      .select('content')
      .eq('page_name', 'our_story')
      .single()
      .then(({ data }) => {
        if (data?.content) setContent(data.content);
      });
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative h-[60vh] bg-[#1A2E1D] flex items-center justify-center text-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2F5233] via-[#1A2E1D] to-black opacity-80" />
        <div className="relative z-10 max-w-3xl px-4">
          <h1 className="text-5xl md:text-7xl font-serif text-white mb-6">{content.hero_title}</h1>
          <p className="text-xl text-[#E8E2D2]/80 font-light">
            {content.hero_description}
          </p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24 max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-3xl font-serif text-[#1A2E1D] mb-8">{content.mission_title}</h2>
        <p className="text-xl text-[#4A4641] leading-relaxed font-light mb-12">
          {content.mission_content}
        </p>
        <div className="w-24 h-px bg-[#2F5233] mx-auto"></div>
      </section>

      {/* Core Values */}
      <section className="bg-[#F9F7F3] py-24 border-y border-[#E8E2D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 text-center">
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#2F5233] text-white rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#2F5233]/20">
                <Leaf className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif text-[#1A2E1D] mb-3">100% Organic</h3>
              <p className="text-[#4A4641]">Grown without synthetic pesticides or fertilizers, exactly as nature intended.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#2F5233] text-white rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#2F5233]/20">
                <Droplet className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif text-[#1A2E1D] mb-3">Water Conscious</h3>
              <p className="text-[#4A4641]">Millets require 70% less water than rice or wheat, preserving our precious aquifers.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#2F5233] text-white rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#2F5233]/20">
                <Sun className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif text-[#1A2E1D] mb-3">Sun-Kissed</h3>
              <p className="text-[#4A4641]">Naturally dried under the tropical sun to preserve essential nutrients and flavor.</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 bg-[#2F5233] text-white rounded-2xl flex items-center justify-center mb-6 shadow-xl shadow-[#2F5233]/20">
                <Wind className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-serif text-[#1A2E1D] mb-3">Climate Resilient</h3>
              <p className="text-[#4A4641]">Empowering agriculture that can withstand the harshest of changing climates.</p>
            </div>
          </div>
        </div>
      </section>

      {/* The Farmers */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="order-2 lg:order-1">
            <h2 className="text-4xl font-serif text-[#1A2E1D] mb-6">Meet the Hands <br/>That Feed Us</h2>
            <p className="text-lg text-[#4A4641] leading-relaxed mb-6">
              We work directly with over 500 smallholder farmers across semi-arid regions. By cutting out the middlemen, we ensure that the people who nurture the earth are paid a premium for their harvest.
            </p>
            <p className="text-lg text-[#4A4641] leading-relaxed mb-8">
              Every purchase you make directly supports rural livelihoods and preserves indigenous farming wisdom for the next generation.
            </p>
            <button className="px-8 py-3 bg-[#1A2E1D] text-white rounded-full font-medium hover:bg-[#2F5233] transition-colors">
              Read Farmer Stories
            </button>
          </div>
          <div className="order-1 lg:order-2">
            <div className="aspect-[4/3] bg-[#E8E2D2] rounded-3xl overflow-hidden shadow-2xl relative flex items-center justify-center">
               <span className="text-[#1A2E1D]/20 font-serif text-3xl">Premium Photography</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

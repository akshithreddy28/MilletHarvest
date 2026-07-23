import { useEffect, useState } from 'react';
import { ArrowRight, Clock, BookOpen, Utensils } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';

type Recipe = {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string;
  prep_time_minutes: number;
  cook_time_minutes: number;
  ingredients: string[];
};

export default function Recipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecipes() {
      const { data, error } = await supabase
        .from('recipes')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        setRecipes(data);
      }
      setLoading(false);
    }
    fetchRecipes();
  }, []);

  return (
    <div className="min-h-screen bg-[#F9F7F3] pt-20">
      <section className="bg-[#1A2E1D] text-center py-32 px-4">
        <span className="text-[#E8E2D2] text-sm font-semibold tracking-widest uppercase mb-4 block animate-fade-in-up">The Kitchen</span>
        <h1 className="text-5xl md:text-6xl font-serif text-white mb-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>Millet Mastery</h1>
        <p className="text-xl text-[#E8E2D2]/80 max-w-2xl mx-auto font-light animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          Discover how versatile and delicious ancient grains can be. Step-by-step guides to incorporating heritage nutrition into your daily meals.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8 animate-pulse">
             {[1,2,3,4].map(i => (
               <div key={i} className="rounded-3xl overflow-hidden bg-white shadow-sm flex flex-col sm:flex-row h-64 border border-[#E8E2D2]">
                  <div className="w-full sm:w-2/5 bg-[#E8E2D2]"></div>
                  <div className="w-full sm:w-3/5 p-8 flex flex-col justify-center space-y-4">
                    <div className="h-6 bg-[#E8E2D2] rounded w-3/4"></div>
                    <div className="h-4 bg-[#E8E2D2] rounded w-full"></div>
                    <div className="h-4 bg-[#E8E2D2] rounded w-1/2"></div>
                  </div>
               </div>
             ))}
          </div>
        ) : recipes.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-[#E8E2D2] animate-fade-in-up">
            <BookOpen className="w-12 h-12 text-[#2F5233] mx-auto mb-4 opacity-50" />
            <p className="text-lg text-[#4A4641] font-serif">No recipes published yet.</p>
            <p className="text-sm text-gray-500 mt-2">Check back soon for delicious new guides!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {recipes.map((recipe, index) => (
              <Link 
                to={`/recipes/${recipe.slug}`} 
                key={recipe.id} 
                className="group relative rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-xl transition-all duration-300 border border-transparent hover:border-[#E8E2D2] flex flex-col sm:flex-row animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms`, animationFillMode: 'both' }}
              >
                <div className="relative w-full sm:w-2/5 aspect-square sm:aspect-auto bg-[#E8E2D2] flex items-center justify-center overflow-hidden flex-shrink-0">
                  {recipe.image_url ? (
                    <img src={recipe.image_url} alt={recipe.title} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <span className="text-[#1A2E1D]/20 font-serif text-2xl">Recipe</span>
                  )}
                </div>
                <div className="p-8 flex flex-col justify-center w-full sm:w-3/5">
                  <span className="text-xs font-medium tracking-widest text-[#2F5233] uppercase mb-2">Guide</span>
                  <h3 className="text-2xl font-serif text-[#1A2E1D] mb-3 group-hover:text-[#2F5233] transition-colors leading-tight line-clamp-2">{recipe.title}</h3>
                  <p className="text-[#4A4641] text-sm line-clamp-2 mb-6 opacity-80">{recipe.description}</p>
                  
                  <div className="flex items-center gap-6 text-[#4A4641] mb-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#2F5233]" /> {recipe.prep_time_minutes + recipe.cook_time_minutes} mins
                    </div>
                    <div className="flex items-center gap-2">
                      <Utensils className="w-4 h-4 text-[#2F5233]" /> {recipe.ingredients?.length || 0} items
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-[#1A2E1D] font-medium group-hover:gap-4 transition-all mt-auto">
                    View Recipe <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

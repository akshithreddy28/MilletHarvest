import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Clock, Utensils, ChefHat } from 'lucide-react';

export default function RecipeDetails() {
  const { slug } = useParams();
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecipe() {
      setLoading(true);
      const { data, error } = await supabase.from('recipes').select('*').eq('slug', slug).single();
      if (!error && data) {
        setRecipe(data);
      }
      setLoading(false);
    }
    if (slug) fetchRecipe();
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-[#F9F7F3]">Loading masterpiece...</div>;
  }

  if (!recipe) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F9F7F3]">
        <p className="text-xl mb-4 font-serif text-[#1A2E1D]">Recipe not found.</p>
        <Link to="/recipes" className="text-[#2F5233] underline hover:text-[#1A2E1D]">Back to Recipes</Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F9F7F3] min-h-screen pt-24 pb-20 animate-fade-in-up">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/recipes" className="inline-flex items-center gap-2 text-sm text-[#4A4641] hover:text-[#2F5233] mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to All Recipes
        </Link>
        
        {/* Header */}
        <div className="text-center mb-12">
          <span className="text-sm font-semibold tracking-widest text-[#2F5233] uppercase mb-4 block">Culinary Guide</span>
          <h1 className="text-4xl md:text-5xl font-serif text-[#1A2E1D] mb-6 leading-tight">{recipe.title}</h1>
          <p className="text-lg text-[#4A4641] max-w-2xl mx-auto">{recipe.description}</p>
        </div>

        {/* Image */}
        <div className="w-full aspect-video sm:aspect-[2/1] rounded-3xl overflow-hidden mb-12 bg-[#E8E2D2] flex items-center justify-center shadow-2xl border-4 border-white">
          {recipe.image_url ? (
            <img src={recipe.image_url} alt={recipe.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[#1A2E1D]/20 font-serif text-3xl">Milleta Kitchen</span>
          )}
        </div>

        {/* Stats */}
        <div className="flex flex-wrap justify-center gap-8 md:gap-16 border-y border-[#E8E2D2] py-8 mb-16 bg-white rounded-3xl shadow-sm">
          <div className="flex flex-col items-center">
            <Clock className="w-6 h-6 text-[#2F5233] mb-2" />
            <span className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Prep</span>
            <span className="text-lg font-medium text-[#1A2E1D]">{recipe.prep_time_minutes} mins</span>
          </div>
          <div className="flex flex-col items-center">
            <ChefHat className="w-6 h-6 text-[#2F5233] mb-2" />
            <span className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Cook</span>
            <span className="text-lg font-medium text-[#1A2E1D]">{recipe.cook_time_minutes} mins</span>
          </div>
          <div className="flex flex-col items-center">
            <Utensils className="w-6 h-6 text-[#2F5233] mb-2" />
            <span className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Total</span>
            <span className="text-lg font-medium text-[#1A2E1D]">{recipe.prep_time_minutes + recipe.cook_time_minutes} mins</span>
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
          {/* Ingredients */}
          <div className="md:col-span-1">
            <h2 className="text-2xl font-serif text-[#1A2E1D] mb-6 flex items-center gap-2 border-b border-[#E8E2D2] pb-4">Ingredients</h2>
            <ul className="space-y-4">
              {recipe.ingredients?.map((ing: string, i: number) => (
                <li key={i} className="flex items-start gap-3 text-[#4A4641] bg-white p-3 rounded-xl shadow-sm border border-[#E8E2D2]/50">
                  <div className="w-2 h-2 rounded-full bg-[#2F5233] mt-2 flex-shrink-0" />
                  <span className="leading-relaxed font-medium">{ing}</span>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Instructions */}
          <div className="md:col-span-2">
            <h2 className="text-2xl font-serif text-[#1A2E1D] mb-6 flex items-center gap-2 border-b border-[#E8E2D2] pb-4">Instructions</h2>
            <div className="space-y-8">
              {recipe.instructions?.map((inst: string, i: number) => (
                <div key={i} className="flex gap-6 group hover:bg-white p-6 rounded-2xl transition-colors hover:shadow-md border border-transparent hover:border-[#E8E2D2]">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#E8E2D2] text-[#2F5233] font-bold flex items-center justify-center font-serif text-xl group-hover:bg-[#2F5233] group-hover:text-white transition-colors">
                    {i + 1}
                  </div>
                  <p className="text-[#4A4641] leading-relaxed pt-1 text-lg">{inst}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

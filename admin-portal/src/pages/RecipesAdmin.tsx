import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Plus, Edit, Trash2, BookOpen, Clock } from 'lucide-react';
import RecipeModal from '../components/products/RecipeModal';

export default function RecipesAdmin() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<any | null>(null);

  const fetchRecipes = async () => {
    setLoading(true);
    const { data } = await supabase.from('recipes').select('*').order('created_at', { ascending: false });
    if (data) setRecipes(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchRecipes();
  }, []);

  const handleSaveRecipe = async (recipeData: any) => {
    if (editingRecipe) {
      const { error } = await supabase.from('recipes').update(recipeData).eq('id', editingRecipe.id);
      if (error) alert('Error updating recipe: ' + error.message);
    } else {
      const { error } = await supabase.from('recipes').insert([recipeData]);
      if (error) alert('Error adding recipe: ' + error.message);
    }
    await fetchRecipes();
  };

  const handleDeleteRecipe = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this recipe?')) {
      const { error } = await supabase.from('recipes').delete().eq('id', id);
      if (error) alert('Error deleting recipe: ' + error.message);
      else fetchRecipes();
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Recipes</h1>
          <p className="text-sm text-gray-500">Manage blog and cooking guides</p>
        </div>
        <button 
          onClick={() => { setEditingRecipe(null); setIsModalOpen(true); }}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Recipe
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-500 text-sm border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 font-medium">Recipe</th>
                <th className="px-6 py-4 font-medium">Time</th>
                <th className="px-6 py-4 font-medium">Ingredients</th>
                <th className="px-6 py-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">Loading recipes...</td>
                </tr>
              ) : recipes.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-gray-500">No recipes found.</td>
                </tr>
              ) : recipes.map((recipe) => (
                <tr key={recipe.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center overflow-hidden flex-shrink-0 border border-emerald-200">
                        {recipe.image_url ? (
                          <img src={recipe.image_url} className="w-full h-full object-cover" alt={recipe.title} />
                        ) : (
                          <BookOpen className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{recipe.title}</div>
                        <div className="text-xs text-gray-500 truncate w-48">{recipe.description}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">
                    <div className="flex items-center gap-1">
                      <Clock className="w-4 h-4 text-gray-400" />
                      {recipe.prep_time_minutes + recipe.cook_time_minutes} mins
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {recipe.ingredients?.length || 0} items
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <button 
                        onClick={() => { setEditingRecipe(recipe); setIsModalOpen(true); }}
                        className="text-gray-400 hover:text-emerald-600 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDeleteRecipe(recipe.id)}
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <RecipeModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSaveRecipe}
        recipe={editingRecipe}
      />
    </div>
  );
}

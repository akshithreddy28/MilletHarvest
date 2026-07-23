import { useState, useEffect } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';

type RecipeModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (recipe: any) => Promise<void>;
  recipe: any | null;
};

export default function RecipeModal({ isOpen, onClose, onSave, recipe }: RecipeModalProps) {
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    image_url: '',
    prep_time_minutes: 0,
    cook_time_minutes: 0,
    ingredients: [] as string[],
    instructions: [] as string[],
  });
  
  const [loading, setLoading] = useState(false);
  const [newIngredient, setNewIngredient] = useState('');
  const [newInstruction, setNewInstruction] = useState('');

  useEffect(() => {
    if (recipe) {
      setFormData({
        title: recipe.title || '',
        slug: recipe.slug || '',
        description: recipe.description || '',
        image_url: recipe.image_url || '',
        prep_time_minutes: recipe.prep_time_minutes || 0,
        cook_time_minutes: recipe.cook_time_minutes || 0,
        ingredients: recipe.ingredients || [],
        instructions: recipe.instructions || [],
      });
    } else {
      setFormData({
        title: '',
        slug: '',
        description: '',
        image_url: '',
        prep_time_minutes: 0,
        cook_time_minutes: 0,
        ingredients: [],
        instructions: [],
      });
    }
  }, [recipe, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await onSave(formData);
    setLoading(false);
    onClose();
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData(prev => ({
      ...prev,
      title,
      slug: prev.slug === '' || prev.slug === prev.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
        : prev.slug
    }));
  };

  const addIngredient = () => {
    if (newIngredient.trim()) {
      setFormData(prev => ({ ...prev, ingredients: [...prev.ingredients, newIngredient.trim()] }));
      setNewIngredient('');
    }
  };

  const addInstruction = () => {
    if (newInstruction.trim()) {
      setFormData(prev => ({ ...prev, instructions: [...prev.instructions, newInstruction.trim()] }));
      setNewInstruction('');
    }
  };

  const removeItem = (type: 'ingredients' | 'instructions', index: number) => {
    setFormData(prev => {
      const arr = [...prev[type]];
      arr.splice(index, 1);
      return { ...prev, [type]: arr };
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
          <h2 className="text-xl font-bold text-gray-900">{recipe ? 'Edit Recipe' : 'Add New Recipe'}</h2>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Recipe Title</label>
              <input type="text" required value={formData.title} onChange={handleTitleChange} className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>
            
            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">URL Slug</label>
              <input type="text" required value={formData.slug} onChange={e => setFormData({...formData, slug: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea required rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>

            <div className="col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
              <input type="url" value={formData.image_url} onChange={e => setFormData({...formData, image_url: e.target.value})} placeholder="https://..." className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (minutes)</label>
              <input type="number" min="0" required value={formData.prep_time_minutes} onChange={e => setFormData({...formData, prep_time_minutes: parseInt(e.target.value) || 0})} className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cook Time (minutes)</label>
              <input type="number" min="0" required value={formData.cook_time_minutes} onChange={e => setFormData({...formData, cook_time_minutes: parseInt(e.target.value) || 0})} className="w-full px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" />
            </div>

            {/* Ingredients */}
            <div className="col-span-2 border-t border-gray-100 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Ingredients</label>
              <ul className="space-y-2 mb-3">
                {formData.ingredients.map((ing, i) => (
                  <li key={i} className="flex justify-between items-center bg-gray-50 px-3 py-2 rounded-lg text-sm border border-gray-200">
                    <span>{ing}</span>
                    <button type="button" onClick={() => removeItem('ingredients', i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newIngredient} 
                  onChange={e => setNewIngredient(e.target.value)} 
                  onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                  placeholder="Add ingredient..." 
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" 
                />
                <button type="button" onClick={addIngredient} className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800"><Plus className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Instructions */}
            <div className="col-span-2 border-t border-gray-100 pt-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">Instructions</label>
              <ul className="space-y-2 mb-3">
                {formData.instructions.map((inst, i) => (
                  <li key={i} className="flex justify-between items-start bg-gray-50 px-3 py-2 rounded-lg text-sm border border-gray-200 gap-2">
                    <span className="font-bold text-gray-400">{i + 1}.</span>
                    <span className="flex-1">{inst}</span>
                    <button type="button" onClick={() => removeItem('instructions', i)} className="text-red-500 hover:text-red-700"><Trash2 className="w-4 h-4" /></button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <textarea 
                  value={newInstruction} 
                  onChange={e => setNewInstruction(e.target.value)} 
                  placeholder="Add step..." 
                  rows={2}
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg outline-none focus:border-emerald-500" 
                />
                <button type="button" onClick={addInstruction} className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 h-fit"><Plus className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
          
          <div className="mt-8 flex justify-end gap-3 pt-6 border-t border-gray-100">
            <button type="button" onClick={onClose} className="px-5 py-2.5 text-gray-600 bg-white border border-gray-200 rounded-lg font-medium hover:bg-gray-50 transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2.5 text-white bg-emerald-600 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Recipe'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

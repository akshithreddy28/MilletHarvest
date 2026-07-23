import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Store, Layout, Type } from 'lucide-react';

export default function Storefront() {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    fetchContent();
  }, []);

  const fetchContent = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('storefront_content').select('*').order('page_name');
    if (!error && data) {
      setPages(data);
    }
    setLoading(false);
  };

  const handleFieldChange = (pageIndex: number, key: string, value: string) => {
    const updatedPages = [...pages];
    updatedPages[pageIndex].content[key] = value;
    setPages(updatedPages);
  };

  const handleSave = async (page: any) => {
    setSaving(page.page_name);
    try {
      const { data, error } = await supabase
        .from('storefront_content')
        .update({ content: page.content })
        .eq('page_name', page.page_name)
        .select();

      if (!error && data?.length === 0) {
        const { error: insertError } = await supabase
          .from('storefront_content')
          .insert({ page_name: page.page_name, content: page.content });
        if (insertError) throw insertError;
      } else if (error) {
         throw error;
      }
      alert(`${page.page_name} content updated successfully!`);
    } catch (err) {
      console.error(err);
      alert('Error updating content.');
    } finally {
      setSaving(null);
    }
  };

  const formatKeyName = (key: string) => {
    return key.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  };

  if (loading) {
    return <div className="p-8 text-gray-400">Loading storefront data...</div>;
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2 flex items-center gap-2">
            <Store className="w-6 h-6 text-emerald-500" /> Storefront Content Engine
          </h1>
          <p className="text-gray-400">Word-for-word dynamic editing access to all customer portal copy.</p>
        </div>
      </div>

      <div className="space-y-12">
        {pages.map((page, index) => (
          <section key={page.id} className="bg-gray-900 rounded-2xl border border-gray-800 p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-800">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2 capitalize">
                <Layout className="w-5 h-5 text-emerald-500" /> {page.page_name.replace('_', ' ')} Page
              </h2>
              <button 
                onClick={() => handleSave(page)}
                disabled={saving === page.page_name}
                className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-lg font-medium transition-colors shadow-lg disabled:opacity-50"
              >
                {saving === page.page_name ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save {page.page_name}
              </button>
            </div>
            
            <div className="grid grid-cols-1 gap-6">
              {Object.keys(page.content).map((key) => {
                const value = page.content[key];
                const isLongText = typeof value === 'string' && value.length > 60;

                return (
                  <div key={key} className="group relative">
                    <label className="flex items-center gap-2 text-sm font-medium text-gray-400 mb-2 group-hover:text-emerald-400 transition-colors">
                      <Type className="w-3.5 h-3.5" /> {formatKeyName(key)}
                    </label>
                    {isLongText ? (
                      <textarea 
                        rows={4}
                        value={value}
                        onChange={e => handleFieldChange(index, key, e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all resize-y shadow-inner"
                      />
                    ) : (
                      <input 
                        type="text" 
                        value={value}
                        onChange={e => handleFieldChange(index, key, e.target.value)}
                        className="w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-white focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition-all shadow-inner"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {pages.length === 0 && (
          <div className="bg-gray-900 rounded-2xl border border-gray-800 p-12 text-center text-gray-500">
            No storefront content blocks found in the database.
          </div>
        )}
      </div>
    </div>
  );
}

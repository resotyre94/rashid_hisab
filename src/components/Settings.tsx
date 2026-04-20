import { useState } from 'react';
import { UserSettings, Category, AppTheme, AppFont } from '../types';
import { Trash2, Tag, Palette, Laptop, Type, CheckCircle2 } from 'lucide-react';
import { cn } from '../lib/utils';

interface SettingsProps {
  settings: UserSettings;
  setSettings: (s: UserSettings) => void;
  setCategories: (c: Category[]) => void;
}

const THEMES: { id: AppTheme; name: string; description: string }[] = [
  { id: 'geometric', name: 'Geometric Neo', description: 'Lime & Zinc high contrast' },
  { id: 'midnight', name: 'Midnight Ocean', description: 'Deep blue & slate focus' },
  { id: 'minimalist', name: 'Minimal Light', description: 'Clean emerald & white' },
];

const FONTS: { id: AppFont; name: string; family: string }[] = [
  { id: 'inter', name: 'Classic Inter', family: '"Inter", sans-serif' },
  { id: 'space-grotesk', name: 'Tech Grotesk', family: '"Space Grotesk", sans-serif' },
  { id: 'jetbrains-mono', name: 'Developer Mono', family: '"JetBrains Mono", monospace' },
  { id: 'outfit', name: 'Modern Outfit', family: '"Outfit", sans-serif' },
];

export default function Settings({ settings, setSettings, setCategories }: SettingsProps) {
  const [newCatName, setNewCatName] = useState('');
  const [newCatType, setNewCatType] = useState<'income' | 'expense'>('expense');
  const [pendingTheme, setPendingTheme] = useState<AppTheme>(settings.theme);

  const addCategory = () => {
    if (!newCatName) return;
    const newCat: Category = {
      id: Math.random().toString(36).substr(2, 9),
      name: newCatName,
      type: newCatType,
      color: newCatType === 'income' ? '#CCFF00' : '#FF4444'
    };
    const updated = [...settings.categories, newCat];
    setCategories(updated);
    setSettings({ ...settings, categories: updated });
    setNewCatName('');
  };

  const removeCategory = (id: string) => {
    const updated = settings.categories.filter(c => c.id !== id);
    setCategories(updated);
    setSettings({ ...settings, categories: updated });
  };

  const activateStyle = () => {
    setSettings({ ...settings, theme: pendingTheme });
  };

  const updateFont = (font: AppFont) => {
    setSettings({ ...settings, font });
  };

  return (
    <div className="space-y-10 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-black tracking-tighter uppercase text-text-main">App Configuration</h2>
        <p className="text-text-dim uppercase tracking-widest font-black text-[10px] mt-1">Personalize your experience</p>
      </div>

      {/* Theme Selection */}
      <section className="neo-card p-8 rounded-2xl space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-white/5 border border-brand-border flex items-center justify-center">
              <Palette size={16} className="text-brand-primary" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">Application Style</h3>
          </div>
          
          <button
            onClick={activateStyle}
            disabled={pendingTheme === settings.theme}
            className={cn(
              "flex items-center gap-2 px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
              pendingTheme === settings.theme 
                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border-2 border-transparent" 
                : "bg-brand-primary text-black border-2 border-white/20 animate-pulse"
            )}
          >
            <CheckCircle2 size={14} /> 
            {pendingTheme === settings.theme ? "Style Active" : "Activate Style"}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {THEMES.map(theme => (
            <button
              key={theme.id}
              onClick={() => setPendingTheme(theme.id)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-left",
                pendingTheme === theme.id
                  ? "bg-brand-primary/5 border-brand-primary/50 ring-2 ring-brand-primary/20"
                  : "bg-brand-dark border-brand-border hover:border-text-dim"
              )}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-black uppercase">{theme.name}</span>
                {settings.theme === theme.id && <Laptop size={12} className="text-brand-primary" />}
              </div>
              <p className="mt-1 text-[9px] font-black uppercase tracking-widest text-text-dim">{theme.description}</p>
              {pendingTheme === theme.id && pendingTheme !== settings.theme && (
                <div className="mt-2 text-[8px] font-black uppercase text-brand-primary italic">Selection Pending...</div>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Font Selection */}
      <section className="neo-card p-8 rounded-2xl space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/5 border border-brand-border flex items-center justify-center">
            <Type size={16} className="text-brand-accent" />
          </div>
          <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">Typography Choice</h3>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {FONTS.map(font => (
            <button
              key={font.id}
              onClick={() => updateFont(font.id)}
              className={cn(
                "p-4 rounded-xl border-2 transition-all text-center",
                settings.font === font.id
                  ? "bg-brand-accent/5 border-brand-accent shadow-[0_0_15px_rgba(var(--brand-accent),0.1)]"
                  : "bg-brand-dark border-brand-border hover:border-text-dim"
              )}
              style={{ fontFamily: font.family }}
            >
              <span className="text-sm font-bold block">{font.name}</span>
              <span className="text-[10px] mt-1 opacity-50 block">Aa Bb Cc</span>
            </button>
          ))}
        </div>
      </section>

      {/* Category Management */}
      <section className="neo-card p-8 rounded-2xl space-y-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-white/5 border border-brand-border flex items-center justify-center">
            <Tag size={16} className="text-brand-accent" />
          </div>
          <h3 className="text-sm font-black uppercase tracking-widest text-text-dim">Category Options</h3>
        </div>

        <div className="p-6 bg-black/40 rounded-xl border border-brand-border space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                 <label className="text-[9px] font-black uppercase tracking-widest text-text-dim ml-1">New Category Name</label>
                 <input 
                   type="text"
                   value={newCatName}
                   onChange={e => setNewCatName(e.target.value)}
                   placeholder="e.g., Grocery, Rent"
                   className="w-full bg-brand-dark border border-brand-border rounded-lg p-3 text-xs font-bold focus:outline-none focus:border-brand-primary"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-[9px] font-black uppercase tracking-widest text-text-dim ml-1">Flow Type</label>
                 <div className="flex bg-brand-dark p-1 rounded-lg border border-brand-border">
                    <button 
                      onClick={() => setNewCatType('expense')}
                      className={cn(
                        "flex-1 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all",
                        newCatType === 'expense' ? "bg-brand-accent text-white" : "text-text-dim"
                      )}
                    >
                      Expense
                    </button>
                    <button 
                      onClick={() => setNewCatType('income')}
                      className={cn(
                        "flex-1 py-1.5 rounded-md text-[9px] font-black uppercase tracking-widest transition-all",
                        newCatType === 'income' ? "bg-brand-primary text-black" : "text-text-dim"
                      )}
                    >
                      Income
                    </button>
                 </div>
              </div>
           </div>
           <button 
                onClick={addCategory}
                className="btn-neon w-full py-3 rounded-lg text-[10px]"
              >
                Add Category
              </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
           {settings.categories.map(cat => (
             <div key={cat.id} className="flex items-center justify-between p-3 bg-black/20 border-2 border-brand-border rounded-xl">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded bg-brand-dark flex items-center justify-center border border-brand-border">
                      <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: cat.type === 'income' ? 'var(--brand-primary)' : 'var(--brand-accent)' }} />
                   </div>
                   <div>
                      <p className="font-bold text-[11px] uppercase tracking-widest">{cat.name}</p>
                      <p className="text-[8px] font-black uppercase text-text-dim">{cat.type}</p>
                   </div>
                </div>
                <button 
                  onClick={() => removeCategory(cat.id)}
                  className="p-1.5 text-text-dim hover:text-brand-accent transition-colors"
                >
                  <Trash2 size={14} />
                </button>
             </div>
           ))}
        </div>
      </section>
    </div>
  );
}

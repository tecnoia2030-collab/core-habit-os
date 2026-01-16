import React, { useState } from 'react';
import { Trash2, Plus, Edit2, Hexagon, Save, X, Activity, Globe } from 'lucide-react';

const Settings = ({
  categories, habits, lang, setLang, t,
  onAddCategory, onUpdateCategory, onDeleteCategory,
  onAddHabit, onUpdateHabit, onDeleteHabit
}) => {
  const [editingHabitId, setEditingHabitId] = useState(null);

  const addCategory = async () => {
    const colors = ['#0ea5e9', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#f43f5e'];
    const nextId = categories.length > 0 ? Math.max(...categories.map(c => c.id)) + 1 : 1;
    const newCategory = {
      name: `${t.new_category || 'Nueva Categoría'} ${nextId}`,
      color: colors[nextId % colors.length]
    };
    if (onAddCategory) await onAddCategory(newCategory);
  };

  const removeCategory = async (id) => {
    if (categories.length <= 1) return;
    if (onDeleteCategory) {
      // Find first available category that isn't this one
      const targetCat = categories.find(c => c.id !== id);

      if (targetCat && onUpdateHabit) {
        const habitsToUpdate = habits.filter(h => h.categoryId === id);
        for (const h of habitsToUpdate) {
          await onUpdateHabit(h.id, { ...h, categoryId: targetCat.id });
        }
      }

      await onDeleteCategory(id);
    }
  };

  const updateCategory = (id, field, value) => {
    const cat = categories.find(c => c.id === id);
    if (cat && onUpdateCategory) {
      onUpdateCategory(id, { ...cat, [field]: value });
    }
  };

  const addHabit = async () => {
    const newHabit = {
      name: t.new_habit_default || "Nuevo Hábito",
      categoryId: categories[0]?.id || 1,
      frequency: [1, 2, 3, 4, 5]
    };
    if (onAddHabit) {
      const id = await onAddHabit(newHabit);
      setEditingHabitId(id);
    }
  };

  const updateHabit = (id, field, value) => {
    const habit = habits.find(h => h.id === id);
    if (habit && onUpdateHabit) {
      const numericId = typeof id === 'string' ? parseInt(id) : id;
      onUpdateHabit(numericId, { ...habit, [field]: value, id: numericId });
    }
  };

  const removeHabit = (id) => {
    if (onDeleteHabit) onDeleteHabit(id);
  };

  const toggleFrequency = (habitId, dayIndex) => {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;

    let newFreq;
    if (habit.frequency.includes(dayIndex)) {
      newFreq = habit.frequency.filter(d => d !== dayIndex);
    } else {
      newFreq = [...habit.frequency, dayIndex].sort();
    }
    updateHabit(habitId, 'frequency', newFreq);
  };

  const DAYS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

  return (
    <div className="settings-view">
      <div className="view-header">
        <h1 className="gradient-text">{t.config_title}</h1>
        <p className="view-subtitle">{t.config_subtitle}</p>
      </div>

      <div className="settings-options card">
        <div className="option-item">
          <div className="opt-label"><Globe size={18} className="icon-neon" /> {t.language}</div>
          <div className="lang-toggle-group">
            <button className={`lang-btn ${lang === 'es' ? 'active' : ''}`} onClick={() => setLang('es')}>Español</button>
            <button className={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>English</button>
          </div>
        </div>
      </div>

      <div className="settings-layout">
        {/* Categories Section */}
        <div className="card settings-card categories-panel">
          <div className="panel-header">
            <h3><Hexagon size={18} className="icon-neon" /> {t.categories}</h3>
            <button className="icon-btn-add" onClick={addCategory}><Plus size={18} /></button>
          </div>
          <div className="categories-grid">
            {categories.map(cat => (
              <div key={`cat-config-${cat.id}`} className="cat-config-item">
                <input
                  type="color"
                  value={cat.color}
                  onChange={(e) => updateCategory(cat.id, 'color', e.target.value)}
                  className="cat-color-picker"
                />
                <input
                  type="text"
                  value={cat.name}
                  onChange={(e) => updateCategory(cat.id, 'name', e.target.value)}
                  className="cat-name-input"
                />
                <button className="cat-delete-btn" onClick={() => removeCategory(cat.id)}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Habits Section */}
        <div className="card settings-card habits-panel">
          <div className="panel-header">
            <h3><Activity size={18} className="icon-neon" /> {t.habits}</h3>
            <button className="btn-futuristic" onClick={addHabit}>
              <Plus size={16} /> {t.new_habit}
            </button>
          </div>
          <div className="habits-list-modern">
            {habits.map(habit => (
              <div key={`habit-config-${habit.id}`} className={`habit-config-row ${editingHabitId === habit.id ? 'editing' : ''}`}>
                <div className="habit-main-info">
                  <div className="habit-name-block">
                    {editingHabitId === habit.id ? (
                      <input
                        autoFocus
                        value={habit.name}
                        onChange={(e) => updateHabit(habit.id, 'name', e.target.value)}
                        onBlur={() => setEditingHabitId(null)}
                        className="edit-h-input"
                      />
                    ) : (
                      <span className="h-name-display" onClick={() => setEditingHabitId(habit.id)}>{habit.name}</span>
                    )}
                  </div>
                  <select
                    value={habit.categoryId}
                    onChange={(e) => updateHabit(habit.id, 'categoryId', parseInt(e.target.value))}
                    className="futuristic-select"
                  >
                    {categories.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div className="habit-freq-block">
                  {DAYS.map((d, i) => (
                    <button
                      key={i}
                      className={`freq-pill ${habit.frequency.includes(i) ? 'active' : ''}`}
                      onClick={() => toggleFrequency(habit.id, i)}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <button className="row-delete-btn" onClick={() => removeHabit(habit.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card settings-card danger-zone">
        <div className="panel-header">
          <h3><Trash2 size={18} className="icon-neon pink" /> {t.danger_zone}</h3>
        </div>
        <p className="danger-text">{t.danger_text}</p>
        <button className="btn-reset" onClick={() => {
          if (window.confirm(t.confirm_reset)) {
            // Updated for Dexie
            import('../utils/db').then(({ db }) => {
              db.delete().then(() => {
                window.localStorage.clear();
                window.location.reload();
              });
            });
          }
        }}>{t.factory_reset}</button>
      </div>

      <style>{`
        /* ... styles remain the same as previous view_file ... */
        .settings-options { margin-bottom: 24px; padding: 20px; display: flex; gap: 24px; }
        .option-item { display: flex; align-items: center; gap: 16px; }
        .opt-label { font-size: 11px; font-weight: 800; color: var(--text-secondary); letter-spacing: 1px; display: flex; align-items: center; gap: 8px; }
        .lang-toggle-group { display: flex; gap: 4px; background: rgba(0,0,0,0.1); padding: 4px; border-radius: 10px; }
        .lang-btn { background: transparent; border: none; padding: 6px 12px; font-size: 10px; font-weight: 800; color: var(--text-secondary); border-radius: 8px; cursor: pointer; }
        .lang-btn.active { background: var(--neon-blue); color: white; box-shadow: 0 0 10px rgba(14, 165, 233, 0.4); }
        .danger-zone { border-color: rgba(244, 63, 94, 0.3); background: rgba(244, 63, 94, 0.05); margin-top: 24px; }
        .danger-text { font-size: 12px; color: var(--text-secondary); margin-bottom: 16px; }
        .btn-reset { width: 100%; padding: 12px; border-radius: 12px; border: 1px solid #f43f5e; background: transparent; color: #f43f5e; font-weight: 800; font-size: 11px; letter-spacing: 1px; cursor: pointer; }
        .btn-reset:hover { background: #f43f5e; color: white; box-shadow: 0 0 15px rgba(244, 63, 94, 0.4); }
        .settings-view { display: flex; flex-direction: column; gap: 32px; }
        .view-header { margin-bottom: 8px; }
        .view-subtitle { font-size: 14px; color: var(--text-secondary); margin-top: 4px; }
        
        .settings-layout { display: grid; grid-template-columns: 380px 1fr; gap: 24px; align-items: start; }
        
        .panel-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
        .panel-header h3 { font-size: 16px; font-weight: 800; letter-spacing: 1px; display: flex; align-items: center; gap: 10px; color: var(--text-primary); }
        .icon-neon { color: var(--neon-blue); filter: drop-shadow(0 0 5px var(--neon-blue)); }

        .categories-grid { display: flex; flex-direction: column; gap: 10px; }
        .cat-config-item { 
          display: flex; align-items: center; gap: 12px; 
          background: rgba(255,255,255,0.05); padding: 8px 12px; border-radius: 12px;
          border: 1px solid var(--border-color);
        }
        .cat-color-picker { 
          appearance: none; -webkit-appearance: none; width: 24px; height: 24px; 
          border: none; border-radius: 6px; cursor: pointer; background: transparent;
        }
        .cat-color-picker::-webkit-color-swatch { border: none; border-radius: 6px; }
        
        .cat-name-input { 
          flex: 1; background: transparent; border: none; font-size: 14px; font-weight: 600;
          color: var(--text-primary); outline: none;
        }
        .cat-delete-btn { background: transparent; border: none; color: var(--text-secondary); opacity: 0.5; padding: 4px; cursor: pointer; }
        .cat-delete-btn:hover { opacity: 1; color: var(--neon-pink); }

        .habits-list-modern { display: flex; flex-direction: column; gap: 12px; }
        .habit-config-row { 
          display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 20px;
          background: rgba(0,0,0,0.02); padding: 16px; border-radius: 16px;
          border: 1px solid var(--border-color);
        }
        .habit-config-row:hover { border-color: rgba(14, 165, 233, 0.3); background: rgba(14, 165, 233, 0.02); }
        
        .habit-main-info { display: flex; gap: 12px; align-items: center; }
        .h-name-display { font-weight: 700; font-size: 15px; cursor: pointer; color: var(--text-primary); }
        .edit-h-input { background: rgba(0,0,0,0.1); border: 1px solid var(--neon-blue); color: var(--text-primary); padding: 4px 8px; border-radius: 4px; font-size: 15px; width: 200px; }

        .futuristic-select { 
          background: rgba(255,255,255,0.05); border: 1px solid var(--border-color); 
          color: var(--text-secondary); font-size: 12px; font-weight: 600; padding: 4px 8px; 
          border-radius: 8px; outline: none;
        }

        .habit-freq-block { display: flex; gap: 4px; }
        .freq-pill { 
          width: 28px; height: 28px; border-radius: 8px; border: 1px solid var(--border-color);
          background: transparent; font-size: 10px; font-weight: 800; color: var(--text-secondary); cursor: pointer;
        }
        .freq-pill.active { background: var(--neon-blue); color: white; border-color: var(--neon-blue); box-shadow: 0 0 10px rgba(14, 165, 233, 0.4); }

        .btn-futuristic { 
          background: var(--neon-green); color: white; border: none; padding: 8px 16px; 
          border-radius: 10px; font-size: 12px; font-weight: 800; display: flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3); cursor: pointer;
        }
        
        .row-delete-btn { background: transparent; border: none; color: #f43f5e; opacity: 0.6; padding: 8px; cursor: pointer; }
        .row-delete-btn:hover { opacity: 1; transform: scale(1.1); }

        .icon-btn-add { background: var(--bg-color); border: 1px solid var(--border-color); color: var(--text-primary); padding: 6px; border-radius: 8px; cursor: pointer; }

        @media (max-width: 1100px) {
          .settings-layout { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Settings;

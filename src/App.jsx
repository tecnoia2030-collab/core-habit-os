import React, { useState, useEffect } from 'react';
import { useLocalStorage } from './hooks/useLocalStorage';
import { CATEGORIES, INITIAL_HABITS } from './utils/constants';
import Dashboard from './components/Dashboard';
import MonthlyTracker from './components/MonthlyTracker';
import Settings from './components/Settings';
import LandingPage from './components/LandingPage';
import { translations } from './utils/translations';
import { db } from './utils/db';
import { useLiveQuery } from 'dexie-react-hooks';

import {
  Settings as SettingsIcon,
  LayoutDashboard,
  Calendar,
  Moon,
  Sun,
  Activity,
  Rocket
} from 'lucide-react';
import './App.css';

function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [theme, setTheme] = useLocalStorage('theme', 'dark');
  const [lang, setLang] = useLocalStorage('lang', 'es');

  const t = translations[lang];

  // Database hooks
  const dbHabits = useLiveQuery(() => db.habits.toArray()) || [];
  const dbCategories = useLiveQuery(() => db.categories.toArray()) || [];
  const dbTracking = useLiveQuery(() => db.tracking.toArray()) || [];

  // Migration and Sync Effect
  useEffect(() => {
    const runMigration = async () => {
      const isMigrated = localStorage.getItem('db_migrated');
      if (isMigrated) return;

      // Migrate Categories
      const localCats = JSON.parse(localStorage.getItem('categories') || 'null');
      if (Array.isArray(localCats) && localCats.length > 0) {
        await db.categories.bulkPut(localCats);
      } else {
        await db.categories.bulkPut(CATEGORIES);
      }

      // Migrate Habits
      const localHabits = JSON.parse(localStorage.getItem('habits') || 'null');
      if (Array.isArray(localHabits) && localHabits.length > 0) {
        const mappedHabits = localHabits.map(h => ({ ...h, id: parseInt(h.id) || h.id }));
        await db.habits.bulkPut(mappedHabits);
      } else {
        const mappedHabits = INITIAL_HABITS.map(h => ({ ...h, id: parseInt(h.id) || h.id }));
        await db.habits.bulkPut(mappedHabits);
      }

      // Migrate Tracking
      const localTracking = JSON.parse(localStorage.getItem('tracking') || 'null');
      if (localTracking && typeof localTracking === 'object' && !Array.isArray(localTracking)) {
        const trackingEntries = [];
        Object.entries(localTracking).forEach(([monthKey, habits]) => {
          if (habits && typeof habits === 'object') {
            Object.entries(habits).forEach(([habitId, days]) => {
              if (days && typeof days === 'object') {
                Object.entries(days).forEach(([day, status]) => {
                  if (status) {
                    const [year, monthIdx] = monthKey.split('-');
                    const m = parseInt(monthIdx) + 1;
                    const dateKey = `${year}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    trackingEntries.push({ habitId: parseInt(habitId), dateKey, status: 1 });
                  }
                });
              }
            });
          }
        });
        if (trackingEntries.length > 0) {
          await db.tracking.bulkPut(trackingEntries);
        }
      }

      localStorage.setItem('db_migrated', 'true');
    };

    const runMaintenance = async () => {
      await runMigration();

      // Database Repair: Force all IDs to numbers if they are strings
      const isRepaired = localStorage.getItem('db_repaired_v2');
      if (!isRepaired) {
        console.log("🛠️ Running DB Repair: Standardizing IDs...");

        // 1. Repair Categories
        const cats = await db.categories.toArray();
        for (const cat of cats) {
          if (typeof cat.id === 'string') {
            const oldId = cat.id;
            const newId = parseInt(oldId);
            if (!isNaN(newId)) {
              await db.categories.delete(oldId);
              await db.categories.put({ ...cat, id: newId });
              // Update habits associated with this category
              const habits = await db.habits.where('categoryId').equals(oldId).toArray();
              for (const h of habits) {
                await db.habits.update(h.id, { categoryId: newId });
              }
            }
          }
        }

        // 2. Repair Habits
        const habits = await db.habits.toArray();
        for (const habit of habits) {
          if (typeof habit.id === 'string') {
            const oldId = habit.id;
            const newId = parseInt(oldId);
            if (!isNaN(newId)) {
              await db.habits.delete(oldId);
              await db.habits.put({ ...habit, id: newId });
              // Update tracking associated with this habit
              const trackings = await db.tracking.where('habitId').equals(oldId).toArray();
              for (const t of trackings) {
                await db.tracking.update(t.id, { habitId: newId });
              }
            }
          }
        }

        // 3. Cleanup tracking habitIds (ensure all are numbers)
        const tracks = await db.tracking.toArray();
        for (const t of tracks) {
          if (typeof t.habitId === 'string') {
            const hid = parseInt(t.habitId);
            if (!isNaN(hid)) {
              await db.tracking.update(t.id, { habitId: hid });
            }
          }
        }

        localStorage.setItem('db_repaired_v2', 'true');
        console.log("✅ DB Repair Complete.");
      }
    };

    runMaintenance();
  }, [INITIAL_HABITS, CATEGORIES]);

  // Format tracking from DB into the format components expect (0-indexed months)
  const formattedTracking = {};
  dbTracking.forEach(entry => {
    const [year, month, day] = entry.dateKey.split('-');
    const monthKey = `${year}-${parseInt(month) - 1}`;
    if (!formattedTracking[monthKey]) formattedTracking[monthKey] = {};
    if (!formattedTracking[monthKey][entry.habitId]) formattedTracking[monthKey][entry.habitId] = {};
    formattedTracking[monthKey][entry.habitId][parseInt(day)] = true;
  });

  const MONTHS = [
    t.jan, t.feb, t.mar, t.apr, t.may, t.jun, t.jul, t.aug, t.sep, t.oct, t.nov, t.dec
  ];

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard
          tracking={formattedTracking}
          habits={dbHabits}
          categories={dbCategories}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          onMonthSelect={setSelectedMonth}
          onViewChange={setActiveView}
          t={t}
          lang={lang}
        />;

      case 'landing':
        return <LandingPage
          onGetStarted={() => setActiveView('dashboard')}
          t={t}
          lang={lang}
        />;

      case 'monthly':
        return <MonthlyTracker
          tracking={formattedTracking}
          setTracking={async (newTracking) => {
            // This is a bit more complex now as we need to find what changed
            // For simplicity in the tracker, we'll implement a toggle function in db.js 
            // and pass it down, or handle it here if the tracker expects a full object.
            // Let's pass a specialized toggle to MonthlyTracker instead.
          }}
          onToggleDay={async (habitId, dateKey) => {
            const existing = await db.tracking.where({ habitId, dateKey }).first();
            if (existing) {
              await db.tracking.delete(existing.id);
            } else {
              await db.tracking.add({ habitId, dateKey, status: 1 });
            }
          }}
          habits={dbHabits}
          categories={dbCategories}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
          t={t}
          lang={lang}
        />;

      case 'settings':
        return <Settings
          categories={dbCategories}
          onAddCategory={async (cat) => await db.categories.add(cat)}
          onUpdateCategory={async (id, cat) => await db.categories.put(cat)}
          onDeleteCategory={async (id) => await db.categories.delete(id)}
          habits={dbHabits}
          onAddHabit={async (h) => await db.habits.add(h)}
          onUpdateHabit={async (id, h) => await db.habits.put(h)}
          onDeleteHabit={async (id) => await db.habits.delete(id)}
          lang={lang}
          setLang={setLang}
          t={t}
        />;

      default:
        return <Dashboard
          tracking={tracking}
          habits={habits}
          categories={categories}
          t={t}
          lang={lang}
        />;
    }
  };

  if (activeView === 'landing') {
    return <LandingPage
      onGetStarted={() => setActiveView('dashboard')}
      t={t}
      lang={lang}
    />;
  }

  return (
    <div className={`app-shell ${theme}`}>
      <header className="main-header">
        <div className="header-left">
          <div className="logo-box neon-glow">
            <Activity size={24} color="var(--neon-blue)" />
          </div>
          <h1 className="gradient-text">{t.app_title}</h1>
        </div>

        <div className="month-selector glass-pill">
          <input
            type="number"
            className="year-input"
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value) || new Date().getFullYear())}
            min="2000"
            max="2100"
          />
          <div className="v-divider"></div>
          {MONTHS.map((m, idx) => (
            <button
              key={idx}
              className={`month-btn ${selectedMonth === idx ? 'active' : ''}`}
              onClick={() => {
                setSelectedMonth(idx);
                setActiveView('monthly');
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={() => setActiveView('landing')}
            title={lang === 'es' ? 'Ver Página de Ventas' : 'View Sales Page'}
          >
            <Rocket size={20} />
          </button>
          <button
            className="theme-toggle"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`}
          >
            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
          </button>
          <button
            className={`action-btn ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveView('dashboard')}
          >
            <LayoutDashboard size={20} />
          </button>
          <button
            className={`action-btn ${activeView === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveView('settings')}
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      <main className="content animate-fade">
        {renderView()}
      </main>
    </div>
  );
}

export default App;

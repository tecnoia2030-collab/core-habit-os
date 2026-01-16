import React from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, AreaChart, Area
} from 'recharts';
import { Calendar, Target, LayoutGrid, Zap, TrendingUp } from 'lucide-react';

const Dashboard = ({ tracking, habits, categories, t, lang, selectedYear, selectedMonth = new Date().getMonth() }) => {
  const today = new Date();
  const dayName = today.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', { weekday: 'long' }).toUpperCase();

  const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const monthName = t[MONTH_KEYS[selectedMonth]].toUpperCase();
  const dayNum = today.getDate();

  // Calculate real data for charts
  const monthlyData = MONTH_KEYS.map((key, idx) => {
    const monthKey = `${selectedYear}-${idx}`;
    const monthTracking = tracking[monthKey] || {};

    let totalExpected = 0;
    let completed = 0;

    habits.forEach(habit => {
      const daysInMonth = new Date(selectedYear, idx + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dayOfWeek = new Date(selectedYear, idx, d).getDay();
        if (habit.frequency.includes(dayOfWeek)) {
          totalExpected++;
          if (monthTracking[habit.id]?.[d]) {
            completed++;
          }
        }
      }
    });

    return {
      name: t[key],
      progress: totalExpected > 0 ? Math.round((completed / totalExpected) * 100) : 0
    };
  });

  const categoryData = categories.map(cat => {
    let totalExpected = 0;
    let completed = 0;

    const monthKey = `${selectedYear}-${selectedMonth}`;
    const monthTracking = tracking[monthKey] || {};

    habits.filter(h => h.categoryId === cat.id).forEach(habit => {
      const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
      for (let d = 1; d <= daysInMonth; d++) {
        const dayOfWeek = new Date(selectedYear, selectedMonth, d).getDay();
        if (habit.frequency.includes(dayOfWeek)) {
          totalExpected++;
          if (monthTracking[habit.id]?.[d]) {
            completed++;
          }
        }
      }
    });

    return {
      name: cat.name,
      progress: totalExpected > 0 ? Math.round((completed / totalExpected) * 100) : 0,
      color: cat.color
    };
  });

  const totalAverage = Math.round(categoryData.reduce((acc, curr) => acc + curr.progress, 0) / (categoryData.length || 1));

  return (
    <div className="dashboard-view">
      <div className="status-grid">
        <div className="card date-viz">
          <div className="viz-bg-icon"><Calendar size={120} /></div>
          <div className="date-content">
            <span className="accent-tag">{t.system_time}</span>
            <h3>{dayName}</h3>
            <h1>{dayNum} {monthName}</h1>
          </div>
        </div>

        <div className="card performance-viz">
          <div className="p-header">
            <div className="icon-neon-box"><Zap size={20} /></div>
            <span>{t.performance_avg}</span>
          </div>
          <div className="p-value">
            <span className="val">{totalAverage}</span>
            <span className="unit">%</span>
          </div>
          <div className="neon-progress-container">
            <div className="neon-progress-bar" style={{ width: `${totalAverage}%` }}></div>
          </div>
        </div>

        <div className="card clusters-viz">
          <div className="p-header">
            <div className="icon-neon-box pink"><LayoutGrid size={20} /></div>
            <span>{t.active_clusters}</span>
          </div>
          <div className="p-value">
            <span className="val">{categories.length}</span>
            <span className="unit">{t.units}</span>
          </div>
          <div className="mini-tags">
            {categories.slice(0, 4).map(c => (
              <span key={`cat-tag-${c.id}`} className="mini-dot-tag" style={{ borderLeftColor: c.color }}>{c.name.split(' ')[0]}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="card main-chart">
          <div className="chart-header">
            <h3><TrendingUp size={18} className="icon-neon" /> {t.annual_progress}</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={monthlyData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorProgress" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--neon-blue)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--neon-blue)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--text-secondary)' }} />
                <Tooltip contentStyle={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', borderRadius: '12px' }} />
                <Area type="monotone" dataKey="progress" stroke="var(--neon-blue)" strokeWidth={3} fillOpacity={1} fill="url(#colorProgress)" dot={{ r: 4, fill: 'var(--neon-blue)', strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card cluster-chart">
          <div className="chart-header">
            <h3><Target size={18} className="icon-neon pink" /> {t.cluster_efficiency}</h3>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={categoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'var(--text-secondary)', fontWeight: 700 }} width={80} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ background: 'var(--card-bg)', borderColor: 'var(--border-color)', borderRadius: '12px' }} />
                <Bar dataKey="progress" radius={[0, 4, 4, 0]} barSize={12}>
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-cat-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <style>{`
        .dashboard-view { display: flex; flex-direction: column; gap: 24px; }
        .status-grid { display: grid; grid-template-columns: 1fr 300px 300px; gap: 24px; }
        
        .date-viz { position: relative; overflow: hidden; display: flex; align-items: center; padding: 40px; }
        .viz-bg-icon { position: absolute; right: -20px; bottom: -20px; color: var(--text-primary); opacity: 0.03; transform: rotate(-15deg); }
        .date-content { position: relative; z-index: 1; }
        .accent-tag { background: rgba(99, 102, 241, 0.1); color: var(--neon-blue); font-size: 10px; font-weight: 900; padding: 4px 8px; border-radius: 6px; letter-spacing: 1px; }
        .date-content h3 { font-size: 20px; color: var(--text-secondary); margin-top: 10px; font-weight: 500; }
        .date-content h1 { font-size: 48px; font-weight: 900; letter-spacing: -1px; }

        .performance-viz, .clusters-viz { display: flex; flex-direction: column; justify-content: space-between; }
        .p-header { display: flex; align-items: center; gap: 10px; font-size: 11px; font-weight: 800; color: var(--text-secondary); letter-spacing: 1px; }
        .icon-neon-box { background: rgba(14, 165, 233, 0.1); border: 1px solid rgba(14, 165, 233, 0.2); padding: 8px; border-radius: 10px; color: var(--neon-blue); }
        .icon-neon-box.pink { background: rgba(236, 72, 153, 0.1); border-color: rgba(236, 72, 153, 0.2); color: var(--neon-pink); }
        
        .p-value { display: flex; align-items: baseline; gap: 4px; margin: 15px 0; }
        .p-value .val { font-size: 40px; font-weight: 900; color: var(--text-primary); }
        .p-value .unit { font-size: 14px; font-weight: 700; color: var(--text-secondary); }

        .neon-progress-container { height: 8px; background: rgba(0,0,0,0.1); border-radius: 4px; overflow: hidden; }
        .neon-progress-bar { height: 100%; background: linear-gradient(90deg, var(--neon-blue), var(--neon-purple)); box-shadow: 0 0 10px rgba(14, 165, 233, 0.5); border-radius: 4px; }
        
        .mini-tags { display: flex; flex-wrap: wrap; gap: 6px; }
        .mini-dot-tag { font-size: 9px; font-weight: 700; background: rgba(255,255,255,0.05); padding: 4px 8px; border-radius: 4px; border-left: 3px solid; color: var(--text-secondary); }

        .charts-grid { display: grid; grid-template-columns: 1fr 400px; gap: 24px; }
        .chart-header h3 { font-size: 14px; font-weight: 800; letter-spacing: 1px; display: flex; align-items: center; gap: 10px; }
        .icon-neon.pink { color: var(--neon-pink); filter: drop-shadow(0 0 5px var(--neon-pink)); }

        @media (max-width: 1200px) {
            .status-grid { grid-template-columns: 1fr; }
            .charts-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;

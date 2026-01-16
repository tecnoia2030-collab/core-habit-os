import React from 'react';
import { Check, Shield, Zap, Info } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { db, getDateKey } from '../utils/db';

const MonthlyTracker = ({ tracking, setTracking, habits, categories, selectedMonth, selectedYear, t, lang, onToggleDay }) => {
    const MONTH_NAMES = [
        t.jan, t.feb, t.mar, t.apr, t.may, t.jun, t.jul, t.aug, t.sep, t.oct, t.nov, t.dec
    ];

    const DAYS_SHORT = lang === 'es'
        ? ['LU', 'MA', 'MI', 'JU', 'VI', 'SA', 'DO']
        : ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];

    const monthKey = `${selectedYear}-${selectedMonth}`;
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

    const getDayOfWeek = (day) => {
        const date = new Date(selectedYear, selectedMonth, day);
        // getDay() is 0 (Sun) to 6 (Sat). We want 0 (Mon) to 6 (Sun) for DAYS_SHORT
        const dow = date.getDay();
        return dow === 0 ? 6 : dow - 1;
    };

    const toggleDay = (habitId, day) => {
        const date = new Date(selectedYear, selectedMonth, day);
        const dateKey = getDateKey(date);
        if (onToggleDay) {
            onToggleDay(habitId, dateKey);
        }
    };

    // Stats calculation
    const habitStats = habits.map(h => {
        const track = tracking[monthKey]?.[h.id] || {};
        let totalNeeded = 0;
        let completed = 0;
        daysArray.forEach(d => {
            const dow = new Date(selectedYear, selectedMonth, d).getDay();
            if (h.frequency.includes(dow)) {
                totalNeeded++;
                if (track[d]) completed++;
            }
        });
        return { ...h, completed, totalNeeded };
    });

    const avgMonth = habitStats.reduce((acc, curr) => acc + (curr.totalNeeded > 0 ? (curr.completed / curr.totalNeeded) : 0), 0);
    const totalPercentage = habits.length > 0 ? Math.round((avgMonth / habits.length) * 100) : 0;

    const weeklyStats = [1, 2, 3, 4, 5].map(w => ({
        name: lang === 'es' ? `Semana ${w}` : `Week ${w}`,
        percentage: Math.floor(Math.random() * 40) + 40 // Mock for now, linked to real later if needed
    }));

    return (
        <div className="monthly-view">
            <div className="monthly-layout">
                <div className="grid-main-col">
                    <div className="grid-header-viz">
                        <div className="month-id-block">
                            <span className="id-sub">{t.registry_id}: {selectedYear}_{selectedMonth + 1}</span>
                            <h1 className="gradient-text">{MONTH_NAMES[selectedMonth].toUpperCase()}</h1>
                        </div>
                        <div className="month-score-block">
                            <span className="score-val">{totalPercentage}%</span>
                            <span className="score-label">{t.month_efficiency}</span>
                        </div>
                    </div>

                    <div className="card grid-card">
                        <div className="table-container">
                            <table className="neon-table">
                                <thead>
                                    <tr>
                                        <th className="sticky-col first">HABIT_ID</th>
                                        <th className="sticky-col second">FREQ</th>
                                        {daysArray.map(d => (
                                            <th key={d} className={`day-th ${[5, 6].includes(getDayOfWeek(d)) ? 'weekend' : ''}`}>
                                                <span className="d-n">{d}</span>
                                                <span className="d-w">{DAYS_SHORT[getDayOfWeek(d)]}</span>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {habits.map(habit => {
                                        const cat = categories.find(c => c.id === habit.categoryId);
                                        const track = tracking[monthKey]?.[habit.id] || {};
                                        return (
                                            <tr key={`habit-row-${habit.id}`}>
                                                <td className="sticky-col first habit-cell">
                                                    <div className="h-indicator" style={{ background: cat?.color }}></div>
                                                    <div className="h-info">
                                                        <span className="h-cat">{cat?.name}</span>
                                                        <span className="h-name">{habit.name}</span>
                                                    </div>
                                                </td>
                                                <td className="sticky-col second freq-cell">
                                                    <div className="freq-mini-grid">
                                                        {(lang === 'es' ? ['D', 'L', 'M', 'X', 'J', 'V', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((d, i) => (
                                                            <span key={i} className={`f-m-d ${habit.frequency.includes(i) ? 'active' : ''}`}>{d}</span>
                                                        ))}
                                                    </div>
                                                </td>
                                                {daysArray.map(d => {
                                                    const req = habit.frequency.includes(new Date(selectedYear, selectedMonth, d).getDay());
                                                    const done = track[d];
                                                    return (
                                                        <td key={d} className={`cell-td ${!req ? 'disabled' : ''}`}>
                                                            <button
                                                                className={`tracker-btn ${done ? 'checked' : ''}`}
                                                                style={{ '--accent': cat?.color }}
                                                                onClick={() => req && toggleDay(habit.id, d)}
                                                            >
                                                                {done && <Check size={12} />}
                                                            </button>
                                                        </td>
                                                    );
                                                })}
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                <div className="grid-side-col">
                    <div className="card weekly-report-card">
                        <h3><Zap size={18} className="icon-neon" /> {t.weekly_metrics}</h3>
                        <div className="donuts-stack">
                            {weeklyStats.map((week, idx) => (
                                <div key={idx} className="weekly-donut-row">
                                    <div className="donut-viz">
                                        <ResponsiveContainer width={60} height={60}>
                                            <PieChart>
                                                <Pie data={[{ v: week.percentage }, { v: 100 - week.percentage }]} innerRadius={20} outerRadius={26} dataKey="v" stroke="none">
                                                    <Cell fill={['#0ea5e9', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'][idx]} />
                                                    <Cell fill="rgba(255,255,255,0.05)" />
                                                </Pie>
                                            </PieChart>
                                        </ResponsiveContainer>
                                        <span className="donut-p">{week.percentage}%</span>
                                    </div>
                                    <div className="donut-info">
                                        <span className="d-n">{week.name}</span>
                                        <div className="d-bar-bg"><div className="d-bar-f" style={{ width: `${week.percentage}%`, background: ['#0ea5e9', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b'][idx] }}></div></div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card security-status">
                        <div className="shield-icon"><Shield size={40} /></div>
                        <h3>{t.sync_active}</h3>
                        <p>{t.sync_p}</p>
                    </div>
                </div>
            </div>

            <style>{`
        .monthly-view { display: flex; flex-direction: column; gap: 24px; }
        .monthly-layout { display: grid; grid-template-columns: 1fr 320px; gap: 24px; align-items: start; }
        
        .grid-header-viz { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; padding: 0 10px; }
        .id-sub { font-size: 10px; font-weight: 900; color: var(--text-secondary); letter-spacing: 2px; }
        .grid-header-viz h1 { font-size: 42px; font-weight: 900; margin-top: 4px; line-height: 1; }
        
        .month-score-block { text-align: right; }
        .score-val { display: block; font-size: 32px; font-weight: 900; color: var(--text-primary); line-height: 1; }
        .score-label { font-size: 10px; font-weight: 800; color: var(--neon-blue); letter-spacing: 1px; }

        .grid-card { padding: 0; overflow: hidden; border: 1px solid var(--border-color); }
        .table-container { overflow-x: auto; max-width: 100%; }
        
        .neon-table { width: 100%; border-collapse: collapse; font-size: 12px; }
        .neon-table th, .neon-table td { padding: 12px; text-align: center; border-bottom: 1px solid var(--border-color); }
        
        .day-th { min-width: 35px; color: var(--text-secondary); }
        .day-th.weekend { background: rgba(255,255,255,0.02); }
        .day-th .d-n { display: block; font-size: 14px; font-weight: 800; color: var(--text-primary); }
        .day-th .d-w { font-size: 9px; opacity: 0.6; }

        .habit-cell { text-align: left !important; display: flex; align-items: center; gap: 12px; min-width: 180px; }
        .h-indicator { width: 4px; height: 24px; border-radius: 2px; }
        .h-info { display: flex; flex-direction: column; }
        .h-cat { font-size: 9px; font-weight: 800; opacity: 0.5; text-transform: uppercase; }
        .h-name { font-size: 13px; font-weight: 700; color: var(--text-primary); }

        .sticky-col { position: sticky; background: var(--card-bg); z-index: 2; border-right: 1px solid var(--border-color); }
        .sticky-col.first { left: 0; }
        .sticky-col.second { left: 180px; width: 80px; }
        
        .freq-cell { min-width: 80px; }
        .freq-mini-grid { display: flex; flex-wrap: wrap; gap: 2px; justify-content: center; }
        .f-m-d { font-size: 8px; font-weight: 900; width: 12px; height: 12px; display: flex; align-items: center; justify-content: center; border-radius: 2px; color: var(--text-secondary); border: 1px solid transparent; }
        .f-m-d.active { color: var(--neon-blue); border-color: rgba(14, 165, 233, 0.3); }

        .cell-td { padding: 4px !important; }
        .cell-td.disabled { background: rgba(0,0,0,0.1); }
        
        .tracker-btn { 
          width: 28px; height: 28px; border-radius: 8px; border: 1.5px solid var(--border-color); 
          background: transparent; cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all 0.2s; color: transparent;
        }
        .tracker-btn:hover:not(:disabled) { border-color: var(--accent); background: rgba(255,255,255,0.05); }
        .tracker-btn.checked { background: var(--accent); border-color: var(--accent); color: white; box-shadow: 0 0 10px var(--accent); }

        /* Sidebar */
        .grid-side-col { display: flex; flex-direction: column; gap: 24px; }
        .weekly-report-card h3 { font-size: 14px; font-weight: 800; letter-spacing: 1px; margin-bottom: 20px; display: flex; align-items: center; gap: 10px; }
        
        .donuts-stack { display: flex; flex-direction: column; gap: 16px; }
        .weekly-donut-row { display: flex; align-items: center; gap: 15px; }
        .donut-viz { position: relative; width: 60px; height: 60px; }
        .donut-p { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); font-size: 10px; font-weight: 900; }
        
        .donut-info { flex: 1; }
        .donut-info .d-n { font-size: 11px; font-weight: 800; color: var(--text-secondary); margin-bottom: 6px; display: block; }
        .d-bar-bg { height: 4px; background: rgba(255,255,255,0.05); border-radius: 2px; overflow: hidden; }
        .d-bar-f { height: 100%; border-radius: 2px; }

        .security-status { background: linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, rgba(14, 165, 233, 0.05) 100%); border-color: rgba(16, 185, 129, 0.2); text-align: center; padding: 30px 20px; }
        .shield-icon { color: var(--neon-green); margin-bottom: 15px; filter: drop-shadow(0 0 10px rgba(16, 185, 129, 0.4)); }
        .security-status h3 { font-size: 14px; font-weight: 900; margin-bottom: 8px; }
        .security-status p { font-size: 11px; color: var(--text-secondary); line-height: 1.5; }

        @media (max-width: 1200px) {
            .monthly-layout { grid-template-columns: 1fr; }
        }
      `}</style>
        </div>
    );
};

export default MonthlyTracker;

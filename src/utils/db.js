import Dexie from 'dexie';

export const db = new Dexie('HabitTrackerDB');

// Define the schema:
// categories: ++id, name, color
// habits: ++id, name, categoryId, frequency (array)
// tracking: ++id, habitId, dateKey (YYYY-MM-DD), status
db.version(1).stores({
    categories: '++id, name',
    habits: '++id, name, categoryId',
    tracking: '++id, habitId, dateKey, [habitId+dateKey]'
});

// Helper to get date key
export const getDateKey = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

// Helper to get month key for yearly storage logic
export const getMonthKey = (year, month) => {
    const m = String(month + 1).padStart(2, '0');
    return `${year}-${m}`;
};

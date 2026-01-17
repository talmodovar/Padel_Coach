import Dexie from 'dexie';

export const db = new Dexie('PadelCoachDB');

db.version(1).stores({
    exercises: '++id, name, theme, level, *tags, createdAt, updatedAt',
    preferences: 'key'
});

db.version(2).stores({
    exercises: '++id, name, theme, level, *tags, createdAt, updatedAt',
    preferences: 'key',
    players: '++id, &lastname, firstname, gender, hand, createdAt', // lastname indexed and unique? maybe not unique on just lastname. Let's use compound if we want to enforce. But user said "sauvegardera les nom pour faire des statistiques". Let's index lastname.
    matches: '++id, date, type, format' // type: 'single' | 'double'
});

export const exportAllData = async () => {
    const exercises = await db.exercises.toArray();
    const players = await db.players.toArray();
    const matches = await db.matches.toArray();
    const preferences = await db.preferences.toArray();
    return { exercises, players, matches, preferences, exportDate: new Date().toISOString(), version: 1 };
};

export const importAllData = async (data) => {
    return db.transaction('rw', db.exercises, db.players, db.matches, db.preferences, async () => {
        // Clear all tables
        await db.exercises.clear();
        await db.players.clear();
        await db.matches.clear();
        await db.preferences.clear();

        // Bulk add
        if (data.exercises) await db.exercises.bulkAdd(data.exercises);
        if (data.players) await db.players.bulkAdd(data.players);
        if (data.matches) await db.matches.bulkAdd(data.matches);
        if (data.preferences) await db.preferences.bulkAdd(data.preferences);
    });
};

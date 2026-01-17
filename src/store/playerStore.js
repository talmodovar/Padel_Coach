import { create } from 'zustand';
import { db } from '../utils/db';

export const usePlayerStore = create((set, get) => ({
    players: [],
    isLoading: false,

    loadPlayers: async () => {
        set({ isLoading: true });
        try {
            const players = await db.players.toArray();
            set({ players, isLoading: false });
        } catch (error) {
            console.error('Failed to load players:', error);
            set({ isLoading: false });
        }
    },

    addPlayer: async (player) => {
        // Enforce Uppercase for lastname
        const formattedPlayer = {
            ...player,
            lastname: player.lastname.toUpperCase(),
            firstname: player.firstname.charAt(0).toUpperCase() + player.firstname.slice(1),
            createdAt: new Date().toISOString()
        };

        // Check duplicates manually to be safe (or rely on Dexie unique index if set, but we didn't set strict unique on compound)
        const existing = await db.players
            .where('lastname').equals(formattedPlayer.lastname)
            .filter(p => p.firstname === formattedPlayer.firstname)
            .first();

        if (existing) {
            throw new Error('Ce joueur existe déjà.');
        }

        const id = await db.players.add(formattedPlayer);
        await get().loadPlayers();
        return id;
    },

    updatePlayer: async (id, updates) => {
        if (updates.lastname) updates.lastname = updates.lastname.toUpperCase();
        if (updates.firstname) updates.firstname = updates.firstname.charAt(0).toUpperCase() + updates.firstname.slice(1);

        await db.players.update(id, updates);
        await get().loadPlayers();
    },

    deletePlayer: async (id) => {
        await db.players.delete(id);
        await get().loadPlayers();
    }
}));

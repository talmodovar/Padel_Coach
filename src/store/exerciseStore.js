import { create } from 'zustand';
import { db } from '../utils/db';

export const useExerciseStore = create((set, get) => ({
    exercises: [],
    currentExercise: null,
    currentSequenceIndex: 0,
    isLoading: false,

    // Charger tous les exercices
    loadExercises: async () => {
        set({ isLoading: true });
        try {
            const exercises = await db.exercises.toArray();
            set({ exercises, isLoading: false });
        } catch (error) {
            console.error('Failed to load exercises:', error);
            set({ isLoading: false });
        }
    },

    // Créer un exercice
    createExercise: async (exerciseData) => {
        const newExercise = {
            ...exerciseData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            sequences: []
        };
        const id = await db.exercises.add(newExercise);
        await get().loadExercises();
        return id;
    },

    // Mettre à jour
    updateExercise: async (id, updates) => {
        await db.exercises.update(id, {
            ...updates,
            updatedAt: new Date().toISOString()
        });

        // Si l'exercice mis à jour est celui en cours, le mettre à jour aussi dans le state
        const { currentExercise } = get();
        if (currentExercise && currentExercise.id === id) {
            const updated = await db.exercises.get(id);
            set({ currentExercise: updated });
        }

        await get().loadExercises();
    },

    // Supprimer
    deleteExercise: async (id) => {
        await db.exercises.delete(id);
        await get().loadExercises();
    },

    // Sélectionner un exercice
    selectExercise: (exercise) => {
        set({ currentExercise: exercise, currentSequenceIndex: 0 });
    },

    // Ajouter une séquence
    addSequence: async (sequence) => {
        const { currentExercise } = get();
        if (!currentExercise) return;

        const updatedSequences = [...(currentExercise.sequences || []), sequence];
        await get().updateExercise(currentExercise.id, { sequences: updatedSequences });
    },

    // Mettre à jour une séquence
    updateSequence: async (sequenceIndex, sequenceUpdates) => {
        const { currentExercise } = get();
        if (!currentExercise || !currentExercise.sequences) return;

        const newSequences = [...currentExercise.sequences];
        newSequences[sequenceIndex] = { ...newSequences[sequenceIndex], ...sequenceUpdates };

        await get().updateExercise(currentExercise.id, { sequences: newSequences });
    },

    // Supprimer une séquence
    deleteSequence: async (sequenceIndex) => {
        const { currentExercise } = get();
        if (!currentExercise || !currentExercise.sequences) return;

        const newSequences = currentExercise.sequences.filter((_, idx) => idx !== sequenceIndex);
        await get().updateExercise(currentExercise.id, { sequences: newSequences });

        // Ajuster l'index si nécessaire
        const { currentSequenceIndex } = get();
        if (currentSequenceIndex >= newSequences.length && newSequences.length > 0) {
            set({ currentSequenceIndex: newSequences.length - 1 });
        } else if (newSequences.length === 0) {
            set({ currentSequenceIndex: 0 });
        }
    },

    // Navigation séquences
    nextSequence: () => {
        const { currentExercise, currentSequenceIndex } = get();
        if (currentExercise && currentExercise.sequences && currentSequenceIndex < currentExercise.sequences.length - 1) {
            set({ currentSequenceIndex: currentSequenceIndex + 1 });
        }
    },

    prevSequence: () => {
        const { currentSequenceIndex } = get();
        if (currentSequenceIndex > 0) {
            set({ currentSequenceIndex: currentSequenceIndex - 1 });
        }
    },

    setCurrentSequenceIndex: (index) => {
        set({ currentSequenceIndex: index });
    },

    // Importer des exercices
    importExercises: async (exercisesData) => {
        set({ isLoading: true });
        try {
            await db.transaction('rw', db.exercises, async () => {
                for (const exercise of exercisesData) {
                    await db.exercises.add(exercise);
                }
            });
            await get().loadExercises();
            set({ isLoading: false });
        } catch (error) {
            console.error('Failed to import exercises:', error);
            set({ isLoading: false });
            throw error;
        }
    }
}));

import { useEffect } from 'react';
import { useExerciseStore } from '../store/exerciseStore';
import toast from 'react-hot-toast';

export const useExercises = () => {
    const store = useExerciseStore();

    useEffect(() => {
        store.loadExercises();
    }, []);

    const createExercise = async (data) => {
        try {
            const id = await store.createExercise(data);
            toast.success('Exercice créé avec succès !');
            return id;
        } catch (error) {
            toast.error('Erreur lors de la création');
            console.error(error);
        }
    };

    const updateExercise = async (id, data) => {
        try {
            await store.updateExercise(id, data);
            toast.success('Exercice mis à jour !');
        } catch (error) {
            toast.error('Erreur lors de la mise à jour');
            console.error(error);
        }
    };

    const deleteExercise = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer cet exercice ?')) {
            try {
                await store.deleteExercise(id);
                toast.success('Exercice supprimé');
            } catch (error) {
                toast.error('Erreur lors de la suppression');
                console.error(error);
            }
        }
    };

    const duplicateExercise = async (exercise) => {
        try {
            const { id, ...rest } = exercise;
            await store.createExercise({
                ...rest,
                name: `${rest.name} (Copie)`,
            });
            toast.success('Exercice dupliqué');
        } catch (error) {
            toast.error('Erreur lors de la duplication');
        }
    };

    return {
        exercises: store.exercises,
        isLoading: store.isLoading,
        createExercise,
        updateExercise,
        deleteExercise,
        duplicateExercise
    };
};

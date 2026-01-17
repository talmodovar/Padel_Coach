export const exportExercise = (exercise) => {
    const dataStr = JSON.stringify(exercise, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${exercise.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
};

export const exportAllExercises = (exercises) => {
    const dataStr = JSON.stringify(exercises, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `padel_coach_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
};

export const validateImport = (data) => {
    const exercises = Array.isArray(data) ? data : [data];

    exercises.forEach(ex => {
        if (!ex.name || !ex.theme || !ex.level) {
            throw new Error(`Exercice invalide (nom: ${ex.name || 'inconnu'}) : nom, thème ou niveau manquant`);
        }

        // Valider les types d'éléments si nécessaire
        if (ex.sequences) {
            ex.sequences.forEach(seq => {
                seq.elements?.forEach(elem => {
                    if (!['player_team1', 'player_team2', 'coach', 'ball'].includes(elem.type)) {
                        console.warn(`Type d'élément inconnu : ${elem.type}, sera ignoré ou affiché par défaut`);
                    }
                });
            });
        }
    });

    return exercises;
};

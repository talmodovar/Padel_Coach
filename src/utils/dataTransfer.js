
/**
 * Exporte des données en fichier JSON
 * @param {any} data - Les données à exporter
 * @param {string} filename - Le nom du fichier (sans extension)
 */
export const exportData = (data, filename) => {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `${filename}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(href);
};

/**
 * Lit un fichier JSON importé
 * @param {File} file - Le fichier à lire
 * @returns {Promise<any>} - Les données parsées
 */
export const importData = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target.result);
                resolve(json);
            } catch (error) {
                reject(new Error('Format JSON invalide'));
            }
        };
        reader.onerror = () => reject(new Error('Erreur de lecture du fichier'));
        reader.readAsText(file);
    });
};

/**
 * Valide et nettoie les exercices importés
 * @param {any} data - Données brutes importées
 * @returns {Array} - Tableau d'exercices valides
 */
export const processImportedExercises = (data) => {
    // Si c'est un objet unique, le mettre dans un tableau
    const items = Array.isArray(data) ? data : [data];

    return items.map(item => {
        // Enlever l'ID pour que la DB en génère un nouveau
        const { id, ...rest } = item;

        // S'assurer que les champs requis existent (basic validation)
        return {
            ...rest,
            name: rest.name || 'Exercice importé',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    });
};

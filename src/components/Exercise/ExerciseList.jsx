import React, { useState, useRef } from 'react';
import { useExerciseStore } from '../../store/exerciseStore';
import { useExercises } from '../../hooks/useExercises';
import { useFilters } from '../../hooks/useFilters';
import { ExerciseCard } from './ExerciseCard';
import { exportData, importData, processImportedExercises } from '../../utils/dataTransfer';
import { ThemeSelector } from '../Forms/ThemeSelector';
import { LevelSelector } from '../Forms/LevelSelector';
import { Input } from '../UI/Input';
import { Search, Plus, Download, Upload, CheckSquare, X } from 'lucide-react';
import { Button } from '../UI/Button';

export const ExerciseList = ({ onSelectExercise, onCreateByType }) => {
    const { exercises, isLoading, deleteExercise, duplicateExercise } = useExercises();
    const importExercises = useExerciseStore(state => state.importExercises);

    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const fileInputRef = useRef(null);

    const handleImportClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            const data = await importData(file);
            const exercisesToImport = processImportedExercises(data);
            await importExercises(exercisesToImport);
            // Optional: Success feedback
        } catch (error) {
            console.error("Import failed", error);
            alert("Erreur lors de l'importation du fichier");
        }

        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleExportAll = () => {
        exportData(exercises, `padel-exercises-all-${new Date().toISOString().split('T')[0]}`);
    };

    const handleExportSelected = () => {
        const selected = exercises.filter(e => selectedIds.includes(e.id));
        exportData(selected, `padel-exercises-selected-${new Date().toISOString().split('T')[0]}`);
        setIsSelectionMode(false);
        setSelectedIds([]);
    };

    const handleToggleSelect = (id) => {
        setSelectedIds(prev =>
            prev.includes(id)
                ? prev.filter(p => p !== id)
                : [...prev, id]
        );
    };

    const toggleSelectionMode = () => {
        setIsSelectionMode(!isSelectionMode);
        setSelectedIds([]);
    };
    const {
        filtered,
        searchTerm, setSearchTerm,
        selectedTheme, setSelectedTheme,
        selectedLevel, setSelectedLevel
    } = useFilters(exercises);

    if (isLoading) return <div className="p-8 text-center">Chargement...</div>;

    return (
        <div className="space-y-6">
            {/* Filtres */}
            <div className="bg-white dark:bg-dark-card p-4 rounded-apple shadow-sm border border-gray-100 dark:border-gray-800 space-y-4">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 max-w-md relative">
                        <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                        <Input
                            placeholder="Rechercher..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <div className="w-full md:w-48">
                        <ThemeSelector value={selectedTheme} onChange={(e) => setSelectedTheme(e.target.value)} />
                    </div>
                    <div className="w-full md:w-48">
                        <LevelSelector value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} />
                    </div>
                    <div className="ml-auto flex items-end gap-2">
                        <input
                            type="file"
                            ref={fileInputRef}
                            hidden
                            accept=".json"
                            onChange={handleFileChange}
                        />

                        {isSelectionMode ? (
                            <>
                                <Button
                                    variant="secondary"
                                    onClick={toggleSelectionMode}
                                    icon={X}
                                    title="Annuler la sélection"
                                >
                                    Annuler
                                </Button>
                                <Button
                                    onClick={handleExportSelected}
                                    icon={Download}
                                    disabled={selectedIds.length === 0}
                                >
                                    {selectedIds.length > 0 ? `Export (${selectedIds.length})` : 'Export'}
                                </Button>
                            </>
                        ) : (
                            <>
                                <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 gap-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleImportClick}
                                        title="Importer des exercices"
                                        className="h-10 w-10 p-0 text-gray-600 dark:text-gray-300"
                                    >
                                        <Upload className="w-5 h-5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleExportAll}
                                        title="Tout exporter"
                                        className="h-10 w-10 p-0 text-gray-600 dark:text-gray-300"
                                    >
                                        <Download className="w-5 h-5" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={toggleSelectionMode}
                                        title="Sélectionner"
                                        className="h-10 w-10 p-0 text-gray-600 dark:text-gray-300"
                                    >
                                        <CheckSquare className="w-5 h-5" />
                                    </Button>
                                </div>
                                <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-1 self-center"></div>
                                <Button onClick={onCreateByType} icon={Plus}>
                                    Nouveau
                                </Button>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Grille de résultats */}
            {filtered.length === 0 ? (
                <div className="text-center py-20 text-gray-500">
                    Aucun exercice trouvé.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filtered.map(ex => (
                        <ExerciseCard
                            key={ex.id}
                            exercise={ex}
                            isSelectionMode={isSelectionMode}
                            isSelected={selectedIds.includes(ex.id)}
                            onToggleSelect={() => handleToggleSelect(ex.id)}
                            onExport={() => exportData(ex, ex.name)}
                            onClick={() => onSelectExercise(ex)}
                            onDelete={deleteExercise}
                            onDuplicate={duplicateExercise}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

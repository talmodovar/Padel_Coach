import React, { useState } from 'react';
import { MainLayout } from './components/Layout/MainLayout';
import { Dashboard } from './components/Stats/Dashboard';
import { ExerciseList } from './components/Exercise/ExerciseList';
import { PlayerList } from './components/Players/PlayerList';
import { MatchList } from './components/Match/MatchList';
import { ExerciseEditor } from './components/Exercise/ExerciseEditor';
import { CreateModal } from './components/Modals/CreateModal';
import { ImportModal } from './components/Modals/ImportModal';
import { ExportModal } from './components/Modals/ExportModal';
import { useExerciseStore } from './store/exerciseStore';


import { Toaster } from 'react-hot-toast';
import { useExercises } from './hooks/useExercises';
import { Settings } from './components/Settings/Settings';
import { useAutoSync } from './hooks/useAutoSync';
import { Cloud, CheckCircle, RefreshCw } from 'lucide-react';
import { LoginScreen } from './components/Auth/LoginScreen';

function App() {
    const [currentView, setCurrentView] = useState('dashboard');
    const [user, setUser] = useState(null); // Auth State
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    const { selectExercise, loadExercises } = useExerciseStore();
    const { createExercise, exercises } = useExercises();

    // Initial load & Auth Check
    React.useEffect(() => {
        loadExercises();

        // Check Auth
        const storedUser = localStorage.getItem('google_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const handleLoginSuccess = (userData) => {
        setUser(userData);
        // Maybe trigger an initial sync/restore check here if desired?
    };

    const handleNavigate = (view) => {
        if (view === 'create') {
            setIsCreateModalOpen(true);
        } else {
            setCurrentView(view);
        }
    };

    const handleSelectExercise = (exercise) => {
        selectExercise(exercise);
        setCurrentView('editor');
    };

    const handleCreate = async (data) => {
        const id = await createExercise(data);
        if (id) {
            setCurrentView('exercises');
        }
    };

    const handleImport = async (importedExercises) => {
        for (const ex of importedExercises) {
            await createExercise(ex);
        }
        setIsImportModalOpen(false);
        setCurrentView('exercises');
    };

    const { isSyncing, lastSyncTime } = useAutoSync();

    // If not authenticated, show Login Screen ONLY
    if (!user) {
        return (
            <>
                <Toaster position="top-right" />
                <LoginScreen onLoginSuccess={handleLoginSuccess} />
            </>
        );
    }

    return (
        <>
            <Toaster position="top-right" />

            {/* Sync Indicator */}
            {lastSyncTime && (
                <div className="fixed bottom-4 right-4 z-50 bg-white dark:bg-dark-elevated rounded-full shadow-lg border border-gray-100 dark:border-gray-700 p-2 flex items-center gap-2 text-xs text-gray-500 animate-in fade-in slide-in-from-bottom-4">
                    {isSyncing ? (
                        <>
                            <RefreshCw className="w-3 h-3 animate-spin text-primary-500" />
                            <span>Synchronisation...</span>
                        </>
                    ) : (
                        <>
                            <Cloud className="w-3 h-3 text-green-500" />
                            <span className="hidden md:inline">Synchronisé {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </>
                    )}
                </div>
            )}


            {currentView === 'editor' ? (
                <ExerciseEditor onBack={() => setCurrentView('exercises')} />
            ) : (
                <MainLayout currentView={currentView} onNavigate={handleNavigate}>
                    {currentView === 'dashboard' && <Dashboard />}
                    {currentView === 'exercises' && (
                        <ExerciseList
                            onSelectExercise={handleSelectExercise}
                            onCreateByType={() => setIsCreateModalOpen(true)}
                        />
                    )}
                    {currentView === 'players' && <PlayerList />}
                    {currentView === 'matchs' && <MatchList />}
                    {/* Settings */}
                    {currentView === 'settings' && <Settings />}
                </MainLayout>
            )}

            {/* Modals are global */}
            <CreateModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onCreate={handleCreate}
            />

            <ImportModal
                isOpen={isImportModalOpen}
                onClose={() => setIsImportModalOpen(false)}
                onImport={handleImport}
            />

            <ExportModal
                isOpen={isExportModalOpen}
                onClose={() => setIsExportModalOpen(false)}
                allExercises={exercises}
            />
        </>
    );
}

export default App;

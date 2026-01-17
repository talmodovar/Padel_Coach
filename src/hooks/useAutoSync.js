
import { useEffect, useRef, useState } from 'react';
import { useExerciseStore } from '../store/exerciseStore';
import { usePlayerStore } from '../store/playerStore';
import { useMatchStore } from '../store/matchStore';
import { googleDriveService } from '../utils/googleDriveService';
import { exportAllData } from '../utils/db';
import toast from 'react-hot-toast';

const DEBOUNCE_DELAY = 30000; // 30 seconds

export const useAutoSync = () => {
    const accessToken = localStorage.getItem('google_access_token');
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSyncTime, setLastSyncTime] = useState(null);
    const timeoutRef = useRef(null);

    // Subscribe to stores to detect changes
    // We just need to know SOMETHING changed, not what.
    // Zustand's subscribe returns an unsubscribe function.

    useEffect(() => {
        if (!accessToken) return;

        const handleStoreChange = () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }

            timeoutRef.current = setTimeout(async () => {
                await performAutoSync();
            }, DEBOUNCE_DELAY);
        };

        // Subscriptions
        const unsubExercises = useExerciseStore.subscribe(handleStoreChange);
        const unsubPlayers = usePlayerStore.subscribe(handleStoreChange);
        const unsubMatches = useMatchStore.subscribe(handleStoreChange);

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
            unsubExercises();
            unsubPlayers();
            unsubMatches();
        };
    }, [accessToken]);

    const performAutoSync = async () => {
        const token = localStorage.getItem('google_access_token');
        if (!token) return;

        setIsSyncing(true);
        // Optional: Silent toast or small indicator
        // const toastId = toast.loading('Synchronisation automatique...', { duration: 2000 });

        try {
            const data = await exportAllData();

            // Need to find existing file ID to avoid duplicate creation spam
            // Ideally we cache the file ID or retrieve it.
            // For auto-sync, let's try to list first (costly?) or store file ID in local storage after first sync

            // Optimization: Store fileID in localStorage
            let fileId = localStorage.getItem('google_drive_file_id');

            if (!fileId) {
                const files = await googleDriveService.listFiles(token);
                // get most recent
                if (files.length > 0) {
                    const sorted = [...files].sort((a, b) => new Date(b.createdTime) - new Date(a.createdTime));
                    fileId = sorted[0].id;
                    localStorage.setItem('google_drive_file_id', fileId);
                }
            }

            const result = await googleDriveService.uploadFile(data, token, fileId);

            if (result && result.id) {
                localStorage.setItem('google_drive_file_id', result.id);
            }

            setLastSyncTime(new Date());
            // toast.success('Synchronisé', { id: toastId });
            console.log('Auto-sync completed', new Date());

        } catch (error) {
            console.error('Auto-sync failed:', error);
            // toast.error('Echec synchro', { id: toastId });
            if (error.message.includes('401') || error.message.includes('403')) {
                // Token expired, stop trying until re-login
            }
        } finally {
            setIsSyncing(false);
        }
    };

    return { isSyncing, lastSyncTime };
};

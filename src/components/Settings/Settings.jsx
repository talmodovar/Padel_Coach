import React, { useState, useEffect } from 'react';
import { useGoogleLogin, googleLogout } from '@react-oauth/google';
import { Button } from '../UI/Button';
import { Card } from '../UI/Card';
import { Cloud, LogOut, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { googleDriveService } from '../../utils/googleDriveService';
import toast from 'react-hot-toast';
import { useAutoSync } from '../../hooks/useAutoSync'; // Optional: Use hook state if we want real-time status here too? Or reuse passed props?

export const Settings = () => {
    const [user, setUser] = useState(null);

    // Initialisation
    useEffect(() => {
        const storedUser = localStorage.getItem('google_user');
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    const handleLogout = () => {
        googleLogout();
        setUser(null);
        localStorage.removeItem('google_user');
        localStorage.removeItem('google_access_token');
        toast.success('Déconnecté');
        // Force reload to trigger App.jsx auth check
        window.location.reload();
    };

    return (
        <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Paramètres</h1>
                <p className="text-gray-500 dark:text-gray-400">Gérez votre compte et vos préférences.</p>
            </div>

            <Card className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold flex items-center gap-2">
                        <Cloud className="w-5 h-5 text-primary-500" />
                        Compte & Synchronisation
                    </h2>
                </div>

                {user ? (
                    <div className="bg-gray-50 dark:bg-dark-elevated rounded-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6">

                        <div className="flex items-center gap-4">
                            {user.picture ? (
                                <img src={user.picture} alt="Profile" className="w-16 h-16 rounded-full border-2 border-white shadow-sm" />
                            ) : (
                                <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-xl">
                                    {user.name?.charAt(0)}
                                </div>
                            )}
                            <div>
                                <p className="font-bold text-lg text-gray-900 dark:text-white">{user.name}</p>
                                <p className="text-sm text-gray-500">{user.email}</p>
                                <div className="flex items-center gap-2 mt-2 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full w-fit">
                                    <CheckCircle className="w-3 h-3" />
                                    <span>Synchronisation active</span>
                                </div>
                            </div>
                        </div>

                        <Button
                            variant="ghost"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50 w-full md:w-auto"
                            onClick={handleLogout}
                        >
                            <LogOut className="w-4 h-4 mr-2" /> Déconnexion
                        </Button>
                    </div>
                ) : (
                    <div className="text-center p-8 text-gray-500">
                        Non connecté. (Cela ne devrait pas arriver si l'auth est forcée).
                    </div>
                )}

                <div className="text-sm text-gray-400 italic text-center pt-4 border-t border-gray-100 dark:border-gray-800">
                    Vos données sont automatiquement sauvegardées sur votre Google Drive personnel.
                </div>
            </Card>
        </div>
    );
};

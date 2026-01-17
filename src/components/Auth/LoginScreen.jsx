import React from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Button } from '../UI/Button';
import { Trophy } from 'lucide-react';
import toast from 'react-hot-toast';

export const LoginScreen = ({ onLoginSuccess }) => {
    const login = useGoogleLogin({
        onSuccess: (codeResponse) => {
            const token = codeResponse.access_token;
            localStorage.setItem('google_access_token', token);

            // Fetch User Info
            fetch(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${token}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json'
                }
            })
                .then((res) => res.json())
                .then((profile) => {
                    localStorage.setItem('google_user', JSON.stringify(profile));
                    toast.success(`Bienvenue ${profile.name} !`);
                    onLoginSuccess(profile);
                })
                .catch((err) => {
                    console.error(err);
                    toast.error("Erreur lors de la récupération du profil.");
                });
        },
        onError: (error) => {
            console.log('Login Failed:', error);
            toast.error("Échec de la connexion Google.");
        },
        scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email'
    });

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-bg flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white dark:bg-dark-card rounded-2xl shadow-xl p-8 text-center space-y-8 animate-in fade-in zoom-in duration-500">

                {/* Logo / Icon */}
                <div className="mx-auto w-20 h-20 bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center text-primary-600 dark:text-primary-400">
                    <Trophy className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Padel Coach</h1>
                    <p className="text-gray-500 dark:text-gray-400">
                        Votre assistant personnel pour gérer entraînements et matchs.
                    </p>
                </div>

                <div className="pt-4 space-y-4">
                    <p className="text-sm text-gray-400 uppercase tracking-wider font-semibold">Connexion requise</p>
                    <Button
                        size="lg"
                        className="w-full justify-center text-base py-6"
                        onClick={() => login()}
                    >
                        <img
                            src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                            alt="Google"
                            className="w-6 h-6 mr-3"
                        />
                        Se connecter avec Google
                    </Button>
                    <p className="text-xs text-gray-400 mt-4">
                        En vous connectant, vos données seront automatiquement synchronisées et sécurisées.
                    </p>
                </div>
            </div>

            <p className="fixed bottom-6 text-xs text-gray-400">
                Padel Coach v1.0 • Fait avec passion
            </p>
        </div>
    );
};

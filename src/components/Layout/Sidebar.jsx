import React from 'react';
import { motion } from 'framer-motion';
import { LayoutDashboard, List, Settings, PlusCircle, Users, Trophy } from 'lucide-react';
import { Button } from '../UI/Button';

export const Sidebar = ({ onNavigate, currentView }) => {
    const menuItems = [
        { id: 'dashboard', label: 'Accueil', icon: LayoutDashboard },
        { id: 'matchs', label: 'Matchs', icon: Trophy },
        { id: 'exercises', label: 'Exercices', icon: List },
        { id: 'players', label: 'Joueurs', icon: Users },
        { id: 'settings', label: 'Paramètres', icon: Settings },
    ];

    return (
        <aside className="w-64 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-gray-800 h-screen hidden md:flex flex-col flex-shrink-0 transition-colors">
            <div className="p-6">
                <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-500 to-primary-700 bg-clip-text text-transparent">
                    Padel Coach
                </h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Gérez vos entraînements</p>
            </div>

            <div className="px-4 mb-6">
                <Button
                    className="w-full justify-start"
                    onClick={() => onNavigate('create')}
                >
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Nouvel Exercice
                </Button>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = currentView === item.id;

                    return (
                        <div
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={`
                        flex items-center px-4 py-3 rounded-apple cursor-pointer transition-colors
                        ${isActive
                                    ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400 font-medium'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-dark-elevated'
                                }
                    `}
                        >
                            <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-primary-600 dark:text-primary-400' : ''}`} />
                            {item.label}
                        </div>
                    );
                })}
            </nav>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                        C
                    </div>
                    <div>
                        <p className="text-sm font-medium dark:text-white">Coach</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Version 1.0</p>
                    </div>
                </div>
            </div>
        </aside>
    );
};

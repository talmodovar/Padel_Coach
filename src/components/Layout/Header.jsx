import React from 'react';
import { ThemeToggle } from './ThemeToggle';
import { Search } from 'lucide-react';

export const Header = ({ title, searchTerm, onSearchChange }) => {
    return (
        <header className="h-16 bg-white dark:bg-dark-card border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 transition-colors sticky top-0 z-10">
            <div className="flex items-center gap-4 flex-1">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white hidden sm:block">
                    {title}
                </h2>

                {/* Barre de recherche globale (optionnelle ici si déplacée dans ExerciseList) */}
                {onSearchChange && (
                    <div className="relative max-w-md w-full ml-4">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-4 w-4 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="block w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-apple leading-5 bg-gray-50 dark:bg-dark-elevated text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-primary-500 focus:border-primary-500 sm:text-sm transition-colors"
                            placeholder="Rechercher..."
                            value={searchTerm || ''}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>
                )}
            </div>

            <div className="flex items-center gap-4">
                <ThemeToggle />
            </div>
        </header>
    );
};

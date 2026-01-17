import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

export const MainLayout = ({ children, currentView, onNavigate }) => {
    return (
        <div className="flex h-screen bg-gray-50 dark:bg-dark-bg font-sans text-gray-900 dark:text-gray-100 overflow-hidden">
            <Sidebar onNavigate={onNavigate} currentView={currentView} />

            <div className="flex-1 flex flex-col h-screen overflow-hidden">
                <Header
                    title={currentView ? currentView.charAt(0).toUpperCase() + currentView.slice(1) : 'Padel Coach'}
                />

                <main className="flex-1 overflow-auto p-6 scroll-smooth">
                    <div className="max-w-7xl mx-auto h-full">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
};

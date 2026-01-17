import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Button } from '../UI/Button';
import { Download, FileJson, FileText } from 'lucide-react';
import { exportAllExercises, exportExercise } from '../../utils/exportImport';

export const ExportModal = ({ isOpen, onClose, allExercises }) => {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-apple bg-white dark:bg-dark-card p-6 text-left align-middle shadow-xl transition-all">
                            <Dialog.Title as="h3" className="text-lg font-medium leading-6 dark:text-white mb-4">
                                Exporter les données
                            </Dialog.Title>

                            <div className="grid gap-3">
                                <Button
                                    variant="secondary"
                                    className="justify-start w-full"
                                    onClick={() => {
                                        exportAllExercises(allExercises);
                                        onClose();
                                    }}
                                >
                                    <FileJson className="w-5 h-5 mr-3 text-yellow-600" />
                                    <div className="text-left">
                                        <div className="font-semibold text-gray-900 dark:text-white">Tout exporter (Backup)</div>
                                        <div className="text-xs text-gray-500">Fichier JSON complet de la base de données</div>
                                    </div>
                                </Button>

                                {/* Placeholder pour futures options */}
                                <div className="text-xs text-center text-gray-400 mt-2">
                                    Pour exporter un exercice spécifique, utilisez le bouton d'export sur sa fiche.
                                </div>
                            </div>

                            <div className="mt-6 flex justify-end">
                                <Button variant="ghost" onClick={onClose}>Fermer</Button>
                            </div>
                        </Dialog.Panel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

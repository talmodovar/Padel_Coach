import React, { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Button } from '../UI/Button';
import { Upload } from 'lucide-react';
import { validateImport } from '../../utils/exportImport';
import toast from 'react-hot-toast';

export const ImportModal = ({ isOpen, onClose, onImport }) => {
    const [file, setFile] = useState(null);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
    };

    const handleImport = () => {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                const exercises = validateImport(data);

                // Clean IDs for new import
                const cleaned = exercises.map(ex => {
                    const { id, ...rest } = ex;
                    return {
                        ...rest,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString()
                    };
                });

                onImport(cleaned);
                onClose();
                toast.success(`${cleaned.length} exercice(s) importé(s)`);
            } catch (error) {
                toast.error(error.message);
            }
        };
        reader.readAsText(file);
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-apple bg-white dark:bg-dark-card p-6 text-left align-middle shadow-xl transition-all">
                            <Dialog.Title as="h3" className="text-lg font-medium leading-6 dark:text-white mb-4">
                                Importer des exercices
                            </Dialog.Title>

                            <div className="mt-2">
                                <p className="text-sm text-gray-500 mb-4">
                                    Sélectionnez un fichier JSON contenant des exercices de Padel Coach.
                                </p>
                                <input
                                    type="file"
                                    accept=".json"
                                    onChange={handleFileChange}
                                    className="block w-full text-sm text-gray-500
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-primary-50 file:text-primary-700
                                hover:file:bg-primary-100"
                                />
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <Button variant="ghost" onClick={onClose}>Annuler</Button>
                                <Button onClick={handleImport} disabled={!file}>
                                    Importer
                                </Button>
                            </div>
                        </Dialog.Panel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

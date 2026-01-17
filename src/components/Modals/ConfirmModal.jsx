import React, { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Button } from '../UI/Button';
import { AlertTriangle } from 'lucide-react';

export const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Supprimer', confirmVariant = 'danger' }) => {
    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Dialog.Panel className="w-full max-w-sm transform overflow-hidden rounded-apple bg-white dark:bg-dark-card p-6 text-left align-middle shadow-xl transition-all">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-full">
                                    <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                                </div>
                                <Dialog.Title as="h3" className="text-lg font-medium leading-6 dark:text-white">
                                    {title}
                                </Dialog.Title>
                            </div>

                            <div className="mt-2">
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {message}
                                </p>
                            </div>

                            <div className="mt-6 flex justify-end gap-3">
                                <Button variant="ghost" onClick={onClose}>
                                    Annuler
                                </Button>
                                <Button variant={confirmVariant} onClick={onConfirm}>
                                    {confirmText}
                                </Button>
                            </div>
                        </Dialog.Panel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

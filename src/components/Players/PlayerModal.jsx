import React, { Fragment, useState, useEffect } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Button } from '../UI/Button';
import { Input } from '../UI/Input';
import { Select } from '../UI/Select';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

export const PlayerModal = ({ isOpen, onClose, onSave, initialData }) => {
    const [formData, setFormData] = useState({
        lastname: '',
        firstname: '',
        gender: 'M',
        hand: 'right'
    });

    useEffect(() => {
        if (initialData) {
            setFormData(initialData);
        } else {
            setFormData({ lastname: '', firstname: '', gender: 'M', hand: 'right' });
        }
    }, [initialData, isOpen]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.lastname || !formData.firstname) {
            toast.error("Nom et prénom requis");
            return;
        }
        onSave(formData);
        onClose();
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                <div className="fixed inset-0 bg-black/25 backdrop-blur-sm" />

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center">
                        <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-apple bg-white dark:bg-dark-card p-6 text-left align-middle shadow-xl transition-all">
                            <div className="flex justify-between items-center mb-4">
                                <Dialog.Title as="h3" className="text-lg font-medium leading-6 dark:text-white">
                                    {initialData ? 'Modifier le joueur' : 'Nouveau joueur'}
                                </Dialog.Title>
                                <Button variant="ghost" size="sm" onClick={onClose} className="p-1"><X className="w-5 h-5" /></Button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <Input
                                    label="Nom"
                                    value={formData.lastname}
                                    onChange={(e) => setFormData({ ...formData, lastname: e.target.value.toUpperCase() })}
                                    placeholder="NADAL"
                                    autoFocus
                                />

                                <Input
                                    label="Prénom"
                                    value={formData.firstname}
                                    onChange={(e) => setFormData({ ...formData, firstname: e.target.value })}
                                    placeholder="Rafael"
                                />

                                <div className="grid grid-cols-2 gap-4">
                                    <Select
                                        label="Genre"
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        options={[
                                            { value: 'M', label: 'Homme' },
                                            { value: 'F', label: 'Femme' }
                                        ]}
                                    />

                                    <Select
                                        label="Main"
                                        value={formData.hand}
                                        onChange={(e) => setFormData({ ...formData, hand: e.target.value })}
                                        options={[
                                            { value: 'right', label: 'Droitier' },
                                            { value: 'left', label: 'Gaucher' }
                                        ]}
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-4">
                                    <Button variant="ghost" onClick={onClose} type="button">Annuler</Button>
                                    <Button type="submit">Enregistrer</Button>
                                </div>
                            </form>
                        </Dialog.Panel>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

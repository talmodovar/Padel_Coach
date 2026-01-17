import React, { useState, useEffect } from 'react';
import { Input } from '../UI/Input';
import { Textarea } from '../UI/Textarea';
import { Button } from '../UI/Button';
import { ThemeSelector } from './ThemeSelector';
import { LevelSelector } from './LevelSelector';
import { TagInput } from './TagInput';

export const ExerciseForm = ({ initialData, onSubmit, onCancel, isLoading }) => {
    const [formData, setFormData] = useState({
        name: '',
        theme: '',
        level: '',
        tags: [],
        globalComment: ''
    });

    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name || '',
                theme: initialData.theme || '',
                level: initialData.level || '',
                tags: initialData.tags || [],
                globalComment: initialData.globalComment || ''
            });
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
        // Clear error
        if (errors[id]) {
            setErrors(prev => ({ ...prev, [id]: null }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        // Validation
        const newErrors = {};
        if (!formData.name.trim()) newErrors.name = 'Le nom est requis';
        if (!formData.theme) newErrors.theme = 'Le thème est requis';
        if (!formData.level) newErrors.level = 'Le niveau est requis';

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors);
            return;
        }

        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Input
                id="name"
                label="Nom de l'exercice"
                value={formData.name}
                onChange={handleChange}
                error={errors.name}
                placeholder="Ex: Volée en diagonale"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ThemeSelector
                    value={formData.theme}
                    onChange={handleChange}
                    error={errors.theme}
                />
                <LevelSelector
                    value={formData.level}
                    onChange={handleChange}
                    error={errors.level}
                />
            </div>

            <TagInput
                label="Tags"
                tags={formData.tags}
                onChange={(newTags) => setFormData(prev => ({ ...prev, tags: newTags }))}
            />

            <Textarea
                id="globalComment"
                label="Description / Objectif global"
                value={formData.globalComment}
                onChange={handleChange}
                placeholder="Description de l'exercice..."
                rows={4}
            />

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                    type="button"
                    variant="ghost"
                    onClick={onCancel}
                    disabled={isLoading}
                >
                    Annuler
                </Button>
                <Button
                    type="submit"
                    variant="primary"
                    disabled={isLoading}
                >
                    {initialData ? 'Mettre à jour' : 'Créer l\'exercice'}
                </Button>
            </div>
        </form>
    );
};

import { useState, useMemo } from 'react';

export const useFilters = (exercises) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTheme, setSelectedTheme] = useState('');
    const [selectedLevel, setSelectedLevel] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);

    const filtered = useMemo(() => {
        if (!exercises) return [];

        return exercises.filter(ex => {
            const matchSearch =
                ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (ex.globalComment && ex.globalComment.toLowerCase().includes(searchTerm.toLowerCase()));

            const matchTheme = !selectedTheme || ex.theme === selectedTheme;
            const matchLevel = !selectedLevel || ex.level === selectedLevel;

            // Match if checks match ALL selected tags
            const matchTags = selectedTags.length === 0 ||
                (ex.tags && selectedTags.every(tag => ex.tags.includes(tag)));

            return matchSearch && matchTheme && matchLevel && matchTags;
        });
    }, [exercises, searchTerm, selectedTheme, selectedLevel, selectedTags]);

    return {
        filtered,
        searchTerm, setSearchTerm,
        selectedTheme, setSelectedTheme,
        selectedLevel, setSelectedLevel,
        selectedTags, setSelectedTags
    };
};

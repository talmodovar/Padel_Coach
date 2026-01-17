import React from 'react';
import { THEMES } from '../../data/themes';
import { Select } from '../UI/Select';

export const ThemeSelector = ({ value, onChange, error }) => {
    return (
        <Select
            label="Thème"
            id="theme"
            value={value}
            onChange={onChange}
            error={error}
            options={[
                { value: '', label: 'Sélectionner un thème' },
                ...THEMES.map(t => ({
                    value: t.value,
                    label: `${t.icon} ${t.label}`
                }))
            ]}
        />
    );
};

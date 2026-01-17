import React from 'react';
import { LEVELS } from '../../data/levels';
import { Select } from '../UI/Select';

export const LevelSelector = ({ value, onChange, error }) => {
    return (
        <Select
            label="Niveau"
            id="level"
            value={value}
            onChange={onChange}
            error={error}
            options={[
                { value: '', label: 'Sélectionner un niveau' },
                ...LEVELS.map(l => ({
                    value: l.value,
                    label: l.label
                }))
            ]}
        />
    );
};

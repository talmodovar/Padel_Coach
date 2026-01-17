import React, { useState, useEffect } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import { useMatchStore } from '../../store/matchStore';
import { Button } from '../UI/Button';
import { Card } from '../UI/Card';
import { Select } from '../UI/Select';
import { Users, User, Trophy, Play } from 'lucide-react';
import { startCase } from 'lodash';

export const MatchSetup = ({ onStart }) => {
    const { players, loadPlayers } = usePlayerStore();
    const { startMatch } = useMatchStore();

    useEffect(() => {
        loadPlayers();
    }, []);

    const [matchType, setMatchType] = useState('double'); // 'single' | 'double'
    const [format, setFormat] = useState('3sets'); // '3sets' | 'proset'
    const [pointSystem, setPointSystem] = useState('golden'); // 'golden' | 'advantage'

    // Team 1
    const [t1p1, setT1P1] = useState('');
    const [t1p2, setT1P2] = useState('');

    // Team 2
    const [t2p1, setT2P1] = useState('');
    const [t2p2, setT2P2] = useState('');

    const playerOptions = players.map(p => ({
        value: p.id,
        label: `${p.lastname} ${p.firstname}`
    }));

    const handleStart = () => {
        // Validation simple
        if (matchType === 'single') {
            if (!t1p1 || !t2p1) return alert('Sélectionnez les joueurs');
        } else {
            if (!t1p1 || !t1p2 || !t2p1 || !t2p2) return alert('Sélectionnez tous les joueurs');
        }

        const team1Ids = matchType === 'single' ? [t1p1] : [t1p1, t1p2];
        const team2Ids = matchType === 'single' ? [t2p1] : [t2p1, t2p2];

        // Retrieve full player objects for the store (or just IDs, store handles it)
        // Store expects full objects or we fetch them? 
        // Let's pass full objects to be safe and fast in UI
        const getPlayer = (id) => players.find(p => p.id == id);

        const matchPlayers = {
            team1: team1Ids.map(getPlayer),
            team2: team2Ids.map(getPlayer)
        };

        const config = {
            type: matchType,
            format,
            setsToWin: format === '3sets' ? 2 : 1, // Simplified logic
            goldenPoint: pointSystem === 'golden'
        };

        startMatch(matchPlayers, config);
        onStart();
    };

    return (
        <div className="max-w-4xl mx-auto p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white flex items-center gap-2">
                <Trophy className="text-yellow-500" />
                Nouvelle Analyse de Match
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Configuration */}
                <Card className="col-span-1 h-fit">
                    <h3 className="font-semibold mb-4 text-gray-700 dark:text-gray-300">Format</h3>
                    <div className="space-y-4">
                        <Select
                            label="Type de match"
                            value={matchType}
                            onChange={(e) => setMatchType(e.target.value)}
                            options={[
                                { value: 'double', label: 'Double (Classique)' },
                                { value: 'single', label: 'Simple (1 contre 1)' }
                            ]}
                        />
                        <Select
                            label="Règles"
                            value={format}
                            onChange={(e) => setFormat(e.target.value)}
                            options={[
                                { value: '3sets', label: '2 Sets gagnants (Classique)' },
                                { value: 'proset', label: 'Pro Set (9 jeux)' } // Placeholder logic
                            ]}
                        />
                        <Select
                            label="Système de points"
                            value={pointSystem}
                            onChange={(e) => setPointSystem(e.target.value)}
                            options={[
                                { value: 'golden', label: 'Punto de Oro (Point en or)' },
                                { value: 'advantage', label: 'Avantage' }
                            ]}
                        />
                    </div>
                </Card>

                {/* Selection Joueurs */}
                <div className="col-span-1 md:col-span-2 space-y-6">
                    {/* Equipe 1 */}
                    <Card className="border-l-4 border-l-blue-500">
                        <h3 className="font-bold text-blue-600 mb-3 flex items-center">
                            <Users className="w-5 h-5 mr-2" /> Équipe 1
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Joueur 1 (Gauche)"
                                value={t1p1}
                                onChange={(e) => setT1P1(e.target.value)}
                                options={[{ value: '', label: 'Sélectionner...' }, ...playerOptions]}
                            />
                            {matchType === 'double' && (
                                <Select
                                    label="Joueur 2 (Droite)"
                                    value={t1p2}
                                    onChange={(e) => setT1P2(e.target.value)}
                                    options={[{ value: '', label: 'Sélectionner...' }, ...playerOptions]}
                                />
                            )}
                        </div>
                    </Card>

                    {/* Team 2 */}
                    <Card className="border-l-4 border-l-red-500">
                        <h3 className="font-bold text-red-600 mb-3 flex items-center">
                            <Users className="w-5 h-5 mr-2" /> Équipe 2
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Select
                                label="Joueur 1 (Gauche)"
                                value={t2p1}
                                onChange={(e) => setT2P1(e.target.value)}
                                options={[{ value: '', label: 'Sélectionner...' }, ...playerOptions]}
                            />
                            {matchType === 'double' && (
                                <Select
                                    label="Joueur 2 (Droite)"
                                    value={t2p2}
                                    onChange={(e) => setT2P2(e.target.value)}
                                    options={[{ value: '', label: 'Sélectionner...' }, ...playerOptions]}
                                />
                            )}
                        </div>
                    </Card>

                    <Button className="w-full py-4 text-lg shadow-lg" onClick={handleStart}>
                        <Play className="w-6 h-6 mr-2" />
                        Commencer l'Analyse
                    </Button>
                </div>
            </div>
        </div>
    );
};

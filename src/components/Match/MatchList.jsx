import React, { useState, useEffect } from 'react';
import { useMatchStore } from '../../store/matchStore';
import { Button } from '../UI/Button';
import { Card } from '../UI/Card';
import { MatchSetup } from './MatchSetup';
import { LiveScorer } from './LiveScorer';
import { PlusCircle, Trash2, History, PlayCircle, Calendar, FileText, Trophy } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { generateMatchPDF } from '../../utils/pdfMatchExport';

export const MatchList = () => {
    const {
        matches,
        loadMatches,
        deleteMatch,
        activeMatch,
        resumeMatch
    } = useMatchStore();

    const [view, setView] = useState('list'); // 'list', 'setup', 'live'

    useEffect(() => {
        loadMatches();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Supprimer définitivement ce match ?')) {
            await deleteMatch(id);
        }
    };

    const handleResume = () => {
        setView('live');
    };

    if (view === 'setup') {
        return <MatchSetup onStart={() => setView('live')} />;
    }

    if (view === 'live') {
        return <LiveScorer onFinish={() => setView('list')} />;
    }

    // Helper to determine winner
    const getWinnerTeam = (score) => {
        if (!score || !score.sets) return 0;
        let t1Sets = 0;
        let t2Sets = 0;
        score.sets.forEach(s => {
            if (s.t1 > s.t2) t1Sets++;
            else if (s.t2 > s.t1) t2Sets++;
        });

        // Simple heuristic: most sets won = winner
        if (t1Sets > t2Sets) return 1;
        if (t2Sets > t1Sets) return 2;
        return 0; // Draw or unfinished
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-white dark:bg-dark-card p-4 rounded-apple shadow-sm">
                <h2 className="text-xl font-bold dark:text-white flex items-center gap-2">
                    <History className="w-5 h-5 text-primary-500" />
                    Historique des Matchs
                </h2>
                <Button onClick={() => setView('setup')}>
                    <PlusCircle className="w-5 h-5 mr-2" />
                    Nouvelle Analyse
                </Button>
            </div>

            {/* Resume Banner */}
            {activeMatch && (
                <div className="bg-primary-50 border border-primary-200 rounded-apple p-4 flex justify-between items-center text-primary-800">
                    <div className="flex items-center gap-3">
                        <div className="animate-pulse w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="font-bold">Match en cours...</span>
                    </div>
                    <Button size="sm" onClick={handleResume}>
                        <PlayCircle className="w-4 h-4 mr-2" /> Reprendre
                    </Button>
                </div>
            )}

            {/* List */}
            <div className="grid gap-4">
                {matches.length === 0 ? (
                    <Card className="text-center py-10 text-gray-500">
                        <p>Aucun match enregistré.</p>
                        <Button variant="ghost" className="mt-4" onClick={() => setView('setup')}>
                            Lancer une analyse
                        </Button>
                    </Card>
                ) : (
                    matches.map(match => {
                        const winner = getWinnerTeam(match.score);
                        const isT1Win = winner === 1;
                        const isT2Win = winner === 2;

                        return (
                            <Card
                                key={match.id}
                                className="group relative flex flex-col md:flex-row gap-4 items-center justify-between cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                onClick={() => {
                                    resumeMatch(match);
                                    handleResume();
                                }}
                            >
                                <div className="flex-1 w-full md:w-auto">
                                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-2">
                                        <Calendar className="w-3 h-3" />
                                        {format(new Date(match.date), "d MMMM yyyy 'à' HH:mm", { locale: fr })}
                                    </p>

                                    <div className="flex items-center gap-8">
                                        {/* Team 1 */}
                                        <div className={`text-right flex-1 flex items-center justify-end gap-2 ${isT1Win ? 'text-green-600 dark:text-green-400 font-bold' : 'text-gray-800 dark:text-gray-200'}`}>
                                            {isT1Win && <Trophy className="w-4 h-4 text-green-500 shrink-0" />}
                                            <div>
                                                {match.players.team1.map(p => (
                                                    <div key={p.id}>{p.lastname} {p.firstname}</div>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Score Summary */}
                                        <div className="flex gap-2 font-mono text-lg font-bold bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded">
                                            {match.score.sets.map((set, i) => (
                                                <div key={i} className="flex flex-col text-center border-r last:border-0 border-gray-300 px-2">
                                                    <span className={set.t1 > set.t2 ? 'text-green-600' : 'text-gray-500'}>{set.t1}</span>
                                                    <span className={set.t2 > set.t1 ? 'text-green-600' : 'text-gray-500'}>{set.t2}</span>
                                                </div>
                                            ))}

                                            {match.score.currentSet && (match.score.currentSet.t1 > 0 || match.score.currentSet.t2 > 0) && (
                                                <div className="flex flex-col text-center px-2 opacity-50 text-gray-400 border-l border-gray-300">
                                                    <span>{match.score.currentSet.t1}</span>
                                                    <span>{match.score.currentSet.t2}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Team 2 */}
                                        <div className={`text-left flex-1 flex items-center justify-start gap-2 ${isT2Win ? 'text-green-600 dark:text-green-400 font-bold' : 'text-gray-800 dark:text-gray-200'}`}>
                                            <div>
                                                {match.players.team2.map(p => (
                                                    <div key={p.id}>{p.lastname} {p.firstname}</div>
                                                ))}
                                            </div>
                                            {isT2Win && <Trophy className="w-4 h-4 text-green-500 shrink-0" />}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex gap-2 transition-opacity">
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        className="p-2 h-auto bg-gray-100 hover:bg-gray-200 text-gray-700"
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent opening match logic
                                            generateMatchPDF(match);
                                        }}
                                        title="Télécharger PDF"
                                    >
                                        <FileText className="w-4 h-4" />
                                    </Button>
                                    <Button
                                        variant="danger"
                                        size="sm"
                                        className="p-2 h-auto"
                                        onClick={(e) => {
                                            e.stopPropagation(); // Prevent opening match logic
                                            handleDelete(match.id);
                                        }}
                                        title="Supprimer"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>
        </div>
    );
};

import React, { useState } from 'react';
import { useMatchStore } from '../../store/matchStore';
import { Button } from '../UI/Button';
import { Card } from '../UI/Card';
import { Undo, Shield, Swords, AlertCircle, CheckCircle2, Trophy, ArrowRight } from 'lucide-react';
import { generateMatchPDF } from '../../utils/pdfMatchExport';

const PlayerCounter = ({ player, onAction, colorClass, stats }) => {
    if (!player) return null;

    return (
        <Card className={`flex flex-col gap-2 p-3 ${colorClass} border-2 h-full relative overflow-hidden`}>
            <div className="text-center mb-2 border-b border-black/10 pb-2">
                <h3 className="font-bold text-lg truncate" title={`${player.lastname} ${player.firstname}`}>
                    {player.lastname}
                </h3>
                <p className="text-xs opacity-75 truncate">{player.firstname}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 flex-1">
                <Button
                    variant="danger"
                    className="flex flex-col items-center justify-center py-4 h-full bg-red-100 hover:bg-red-200 text-red-700 border-red-200 relative"
                    onClick={() => onAction(player.id, 'fault')}
                >
                    <AlertCircle className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-bold uppercase">Faute Directe</span>
                    <span className="absolute top-1 right-2 text-xs font-bold opacity-60">{stats.fault || 0}</span>
                </Button>

                <Button
                    variant="warning"
                    className="flex flex-col items-center justify-center py-4 h-full bg-orange-100 hover:bg-orange-200 text-orange-700 border-orange-200 relative"
                    onClick={() => onAction(player.id, 'return_fault')}
                >
                    <Shield className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-bold uppercase">Faute Retour</span>
                    <span className="absolute top-1 right-2 text-xs font-bold opacity-60">{stats.return_fault || 0}</span>
                </Button>

                <Button
                    variant="secondary"
                    className="flex flex-col items-center justify-center py-4 h-full bg-purple-100 hover:bg-purple-200 text-purple-700 border-purple-200 relative"
                    onClick={() => onAction(player.id, 'forced_fault')}
                >
                    <Swords className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-bold uppercase">F. Forcée</span>
                    <span className="absolute top-1 right-2 text-xs font-bold opacity-60">{stats.forced_fault || 0}</span>
                </Button>

                <Button
                    variant="success"
                    className="flex flex-col items-center justify-center py-4 h-full bg-green-100 hover:bg-green-200 text-green-700 border-green-200 relative"
                    onClick={() => onAction(player.id, 'winner')}
                >
                    <CheckCircle2 className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-bold uppercase">Gagnant</span>
                    <span className="absolute top-1 right-2 text-xs font-bold opacity-60">{stats.winner || 0}</span>
                </Button>
            </div>

            <div className="text-[10px] text-center text-gray-400 mt-1">
                Total: {(stats.fault || 0) + (stats.return_fault || 0) + (stats.forced_fault || 0) + (stats.winner || 0)} coups
            </div>
        </Card>
    );
};

export const LiveScorer = ({ onFinish }) => {
    const { activeMatch, recordAction, stopMatch, undoLastAction } = useMatchStore();

    if (!activeMatch) return <div>Chargement du match...</div>;

    const { players, score, stats } = activeMatch;
    const isFinished = score.isMatchFinished || false;
    const winnerTeam = score.winner || 0;

    // Helper to get stats for a player
    const getStats = (id) => {
        const playerStats = stats.filter(s => s.playerId == id);
        return {
            fault: playerStats.filter(s => s.actionType === 'fault').length,
            return_fault: playerStats.filter(s => s.actionType === 'return_fault').length,
            forced_fault: playerStats.filter(s => s.actionType === 'forced_fault').length,
            winner: playerStats.filter(s => s.actionType === 'winner').length,
        };
    };

    return (
        <div className="flex flex-col h-[calc(100vh-64px)] overflow-hidden bg-gray-50 dark:bg-dark-bg relative">

            {/* Match Finished Overlay */}
            {isFinished && (
                <div className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
                    <Card className="max-w-md w-full p-8 text-center animate-bounce-in bg-white dark:bg-gray-800 border-4 border-yellow-400">
                        <Trophy className="w-20 h-20 text-yellow-500 mx-auto mb-4" />
                        <h2 className="text-3xl font-bold mb-2 text-gray-900 dark:text-white">
                            Victoire Équipe {winnerTeam} !
                        </h2>
                        <p className="text-gray-500 mb-6">
                            Le match est terminé.
                        </p>

                        <div className="flex flex-col gap-3">
                            <Button onClick={() => generateMatchPDF(activeMatch)}>
                                Télécharger le Rapport
                            </Button>
                            <Button variant="primary" onClick={async () => {
                                await stopMatch();
                                onFinish();
                            }}>
                                <ArrowRight className="w-5 h-5 mr-2" />
                                Retour à l'accueil
                            </Button>
                        </div>
                    </Card>
                </div>
            )}

            {/* Scoreboard Header */}
            <div className="bg-gray-900 text-white p-4 shadow-md shrink-0">
                <div className="flex justify-between items-center max-w-5xl mx-auto">
                    {/* Team 1 Score */}
                    <div className="text-right flex-1 pr-8 border-r border-gray-700">
                        <h2 className="text-2xl font-bold text-blue-400">Équipe 1</h2>
                        <div className="text-4xl font-mono">{score.currentGame.value1}</div>
                    </div>

                    {/* Sets Display */}
                    <div className="px-8 text-center">
                        <div className="text-sm text-gray-400 uppercase tracking-widest mb-1">Sets</div>
                        <div className="flex gap-4 text-2xl font-mono font-bold">
                            {(score.sets || []).map((s, i) => (
                                <div key={i} className="flex flex-col">
                                    <span className="text-blue-400">{s.t1}</span>
                                    <span className="text-red-400">{s.t2}</span>
                                </div>
                            ))}
                            {!isFinished && (
                                <div className="flex flex-col bg-gray-800 px-2 rounded">
                                    <span className="text-blue-200">{score.currentSet.t1}</span>
                                    <span className="text-red-200">{score.currentSet.t2}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Team 2 Score */}
                    <div className="text-left flex-1 pl-8 border-l border-gray-700">
                        <h2 className="text-2xl font-bold text-red-400">Équipe 2</h2>
                        <div className="text-4xl font-mono">{score.currentGame.value2}</div>
                    </div>
                </div>
            </div>

            {/* Actions Toolbar */}
            <div className="bg-white dark:bg-dark-card border-b p-2 flex justify-center gap-4 shrink-0">
                <Button variant="ghost" size="sm" icon={Undo} onClick={undoLastAction} disabled={isFinished}>Annuler</Button>
                <div className="w-px bg-gray-300"></div>

                <button
                    className="px-4 py-2 bg-red-600 text-white rounded font-bold hover:bg-red-700 active:scale-95 transition-transform"
                    onClick={async (e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        console.log("Native button clicked");

                        // Small timeout to allow UI update
                        await new Promise(r => setTimeout(r, 50));

                        if (window.confirm('Terminer le match ?')) {
                            console.log("Confirmed native");
                            try {
                                await stopMatch();
                                console.log("Stopped native");
                                onFinish();
                            } catch (error) {
                                alert("Erreur: " + error.message);
                            }
                        }
                    }}
                >
                    Terminer le match
                </button>
            </div>

            {/* Main Counters Area */}
            <div className={`flex-1 overflow-auto p-4 transition-opacity ${isFinished ? 'opacity-25 pointer-events-none' : ''}`}>
                <div className="h-full max-w-6xl mx-auto grid grid-cols-2 gap-4 lg:gap-8">
                    {/* Team 1 Zone */}
                    <div className="space-y-4 flex flex-col justify-center bg-blue-50/50 rounded-xl p-4 border border-blue-100">
                        <PlayerCounter
                            player={players.team1[0]}
                            onAction={recordAction}
                            colorClass="border-blue-200 bg-white"
                            stats={getStats(players.team1[0].id)}
                        />
                        {players.team1[1] && (
                            <PlayerCounter
                                player={players.team1[1]}
                                onAction={recordAction}
                                colorClass="border-blue-200 bg-white"
                                stats={getStats(players.team1[1].id)}
                            />
                        )}
                    </div>

                    {/* Team 2 Zone */}
                    <div className="space-y-4 flex flex-col justify-center bg-red-50/50 rounded-xl p-4 border border-red-100">
                        <PlayerCounter
                            player={players.team2[0]}
                            onAction={recordAction}
                            colorClass="border-red-200 bg-white"
                            stats={getStats(players.team2[0].id)}
                        />
                        {players.team2[1] && (
                            <PlayerCounter
                                player={players.team2[1]}
                                onAction={recordAction}
                                colorClass="border-red-200 bg-white"
                                stats={getStats(players.team2[1].id)}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

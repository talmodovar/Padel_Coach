import React from 'react';
import { Card } from '../UI/Card';
import { Badge } from '../UI/Badge';
import { Clock, Users, UserCircle, Circle, Trash2, Copy, Edit, Download, CheckSquare, Square } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '../UI/Button';

export const ExerciseCard = ({ exercise, onClick, onDelete, onDuplicate, onExport, isSelected, isSelectionMode, onToggleSelect }) => {
    // Calculer les totaux d'éléments pour la première séquence ou une moyenne
    const firstSeq = exercise.sequences?.[0];
    const team1Count = firstSeq?.elements?.filter(e => e.type === 'player_team1').length || 0;
    const team2Count = firstSeq?.elements?.filter(e => e.type === 'player_team2').length || 0;
    const coachCount = firstSeq?.elements?.filter(e => e.type === 'coach').length || 0;

    const levelColors = {
        debutant: 'green',
        p25: 'blue',
        p100: 'indigo',
        p250: 'purple',
        p500: 'pink',
        expert: 'red'
    };

    return (
        <Card
            className={`hover:border-primary-500 border transition-colors group relative ${isSelected ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10' : 'border-transparent'}`}
            hover
            onClick={isSelectionMode ? onToggleSelect : onClick}
        >
            {/* Selection Checkbox Overlay */}
            {(isSelectionMode || isSelected) && (
                <div className="absolute top-4 left-4 z-10 text-primary-600 dark:text-primary-400">
                    {isSelected ? <CheckSquare className="w-6 h-6" /> : <Square className="w-6 h-6" />}
                </div>
            )}
            <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{exercise.name}</h3>
                <Badge color={levelColors[exercise.level] || 'gray'}>{exercise.level}</Badge>
            </div>

            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4 flex items-center gap-2">
                <span>{exercise.theme}</span>
                <span>•</span>
                <span className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {formatDistanceToNow(new Date(exercise.updatedAt), { addSuffix: true, locale: fr })}
                </span>
            </p>

            {/* Tags */}
            {exercise.tags && exercise.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                    {exercise.tags.slice(0, 3).map(tag => (
                        <Badge key={tag} className="text-[10px] px-1.5 py-0">{tag}</Badge>
                    ))}
                    {exercise.tags.length > 3 && (
                        <span className="text-xs text-gray-400">+{exercise.tags.length - 3}</span>
                    )}
                </div>
            )}

            {/* Résumé éléments (bas de carte) */}
            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                {(team1Count > 0 || team2Count > 0 || coachCount > 0) ? (
                    <>
                        {team1Count > 0 && (
                            <div className="flex items-center gap-1" title="Joueurs équipe 1">
                                <div className="w-2 h-2 rounded-full bg-team1"></div>
                                <span>{team1Count}</span>
                            </div>
                        )}
                        {team2Count > 0 && (
                            <div className="flex items-center gap-1" title="Joueurs équipe 2">
                                <div className="w-2 h-2 rounded-full bg-team2"></div>
                                <span>{team2Count}</span>
                            </div>
                        )}
                        {coachCount > 0 && (
                            <div className="flex items-center gap-1" title="Coach">
                                <div className="w-2 h-2 rounded-full bg-coach"></div>
                                <span>{coachCount}</span>
                            </div>
                        )}
                    </>
                ) : (
                    <span className="text-xs italic text-gray-400">Vide</span>
                )}

                <span className="ml-auto text-xs text-gray-400">
                    {exercise.sequences?.length || 0} séq.
                </span>
            </div>

            {/* Actions overlay (visible on hover) - Hide in selection mode */}
            {!isSelectionMode && (
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-8 w-8 rounded-full bg-white dark:bg-dark-elevated shadow-sm"
                        onClick={(e) => { e.stopPropagation(); onExport(exercise); }}
                        title="Exporter"
                    >
                        <Download className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-8 w-8 rounded-full bg-white dark:bg-dark-elevated shadow-sm"
                        onClick={(e) => { e.stopPropagation(); onDuplicate(exercise); }}
                        title="Dupliquer"
                    >
                        <Copy className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="p-1 h-8 w-8 rounded-full bg-white dark:bg-dark-elevated shadow-sm hover:bg-red-50 dark:hover:bg-red-900/20"
                        onClick={(e) => { e.stopPropagation(); onDelete(exercise.id); }}
                        title="Supprimer"
                    >
                        <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                </div>
            )}
        </Card>
    );
};

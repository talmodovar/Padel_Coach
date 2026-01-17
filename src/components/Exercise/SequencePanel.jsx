import React from 'react';
import { Button } from '../UI/Button';
import { Textarea } from '../UI/Textarea';
import { Plus, Trash2, ArrowUp, ArrowDown, ChevronRight } from 'lucide-react';

export const SequencePanel = ({
    sequences,
    currentIndex,
    onSelect,
    onAdd,
    onDelete,
    onUpdate,
    isEditable
}) => {
    return (
        <div className="flex flex-col h-full bg-white dark:bg-dark-card border-r border-gray-200 dark:border-gray-800 w-80">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <h3 className="font-semibold dark:text-white">Séquences</h3>
                {isEditable && (
                    <Button size="sm" onClick={onAdd} variant="ghost" className="p-2">
                        <Plus className="w-5 h-5" />
                    </Button>
                )}
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-2">
                {sequences.map((seq, index) => (
                    <div
                        key={seq.id || index}
                        onClick={() => onSelect(index)}
                        className={`
              p-3 rounded-apple cursor-pointer transition-colors border
              ${index === currentIndex
                                ? 'bg-primary-50 border-primary-500 ring-1 ring-primary-500 dark:bg-primary-900/20'
                                : 'bg-gray-50 dark:bg-dark-elevated border-transparent hover:border-gray-300 dark:hover:border-gray-600'}
            `}
                    >
                        <div className="flex justify-between items-center mb-2">
                            <span className={`font-medium ${index === currentIndex ? 'text-primary-700 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'}`}>
                                {seq.name || `Séquence ${index + 1}`}
                            </span>
                            {isEditable && sequences.length > 1 && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                                    onClick={(e) => { e.stopPropagation(); onDelete(index); }}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            )}
                        </div>

                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">
                            {seq.comment || "Pas de commentaire"}
                        </p>
                    </div>
                ))}
            </div>

            {/* Editor Commentaire Séquence Courante */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-dark-elevated">
                <h4 className="text-sm font-medium mb-2 dark:text-white">Commentaire de la séquence</h4>
                <Textarea
                    value={sequences[currentIndex]?.comment || ''}
                    onChange={(e) => onUpdate(currentIndex, { comment: e.target.value })}
                    placeholder="Détails tactiques de cette séquence..."
                    className="text-xs min-h-[100px]"
                    disabled={!isEditable}
                />
            </div>
        </div>
    );
};

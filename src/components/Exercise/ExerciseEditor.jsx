import React, { useEffect, useState } from 'react';
import { useExerciseStore } from '../../store/exerciseStore';
import { PadelCourt } from '../Court/PadelCourt';
import { SequencePanel } from './SequencePanel';
import { Button } from '../UI/Button';
import { ArrowLeft, Save } from 'lucide-react';
import { Badge } from '../UI/Badge';
import { Input } from '../UI/Input';
import { v4 as uuidv4 } from 'uuid';

export const ExerciseEditor = ({ onBack }) => {
    const {
        currentExercise,
        currentSequenceIndex,
        setCurrentSequenceIndex,
        addSequence,
        updateSequence,
        deleteSequence,
        updateExercise // Pour auto-save
    } = useExerciseStore();

    const [localTitle, setLocalTitle] = useState('');

    useEffect(() => {
        if (currentExercise) {
            setLocalTitle(currentExercise.name);
        }
    }, [currentExercise?.name]);

    if (!currentExercise) return <div>Chargement...</div>;

    const currentSequence = currentExercise.sequences[currentSequenceIndex];

    // Gestionnaires pour le terrain
    const handleElementMove = (id, newPos) => {
        if (!currentSequence) return;

        // MAJ position élément dans la séquence
        const updatedElements = currentSequence.elements.map(el =>
            el.id === id ? { ...el, ...newPos } : el
        );
        updateSequence(currentSequenceIndex, { elements: updatedElements });
    };

    const handleElementAdd = (element) => {
        if (!currentSequence) return;
        const updatedElements = [...(currentSequence.elements || []), element];
        updateSequence(currentSequenceIndex, { elements: updatedElements });
    };

    const handleArrowAdd = (arrow) => {
        if (!currentSequence) return;
        const updatedArrows = [...(currentSequence.arrows || []), arrow];
        updateSequence(currentSequenceIndex, { arrows: updatedArrows });
    };

    const handleElementDelete = (id) => {
        if (!currentSequence) return;
        // Check if it's an arrow or element
        if (id.startsWith('arrow-')) {
            const updatedArrows = currentSequence.arrows.filter(a => a.id !== id);
            updateSequence(currentSequenceIndex, { arrows: updatedArrows });
        } else {
            const updatedElements = currentSequence.elements.filter(e => e.id !== id);
            updateSequence(currentSequenceIndex, { elements: updatedElements });
        }
    };

    const handleAddSequence = () => {
        // Cloner la séquence courante pour la nouvelle ou partir de zéro
        // Ici on part de zéro + copie éléments setup de base si on veut
        const newSeq = {
            id: uuidv4(),
            name: `Séquence ${currentExercise.sequences.length + 1}`,
            comment: '',
            elements: [], // Optionnel: copier les joueurs fixes
            arrows: []
        };
        addSequence(newSeq);
        setCurrentSequenceIndex(currentExercise.sequences.length); // Aller à la nouvelle
    };

    const handleTitleChange = (e) => {
        setLocalTitle(e.target.value);
    };

    const handleTitleBlur = () => {
        if (localTitle !== currentExercise.name) {
            updateExercise(currentExercise.id, { name: localTitle });
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-100 dark:bg-dark-bg">
            {/* Top Bar Editor */}
            <div className="bg-white dark:bg-dark-card border-b border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4 shadow-sm z-10">
                <Button variant="ghost" onClick={onBack} size="sm">
                    <ArrowLeft className="w-5 h-5 mr-1" />
                    Retour
                </Button>

                <div className="flex-1 flex items-center gap-4">
                    <Input
                        value={localTitle}
                        onChange={handleTitleChange}
                        onBlur={handleTitleBlur}
                        className="font-bold text-lg min-w-[300px]"
                    />
                    <Badge color="blue">{currentExercise.theme}</Badge>
                    <Badge color="purple">{currentExercise.level}</Badge>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <Save className="w-4 h-4" />
                    Auto-save actif
                </div>
            </div>

            {/* Main Content */}
            <div className="flex flex-1 overflow-hidden">
                {/* Left: Sequence Panel */}
                <SequencePanel
                    sequences={currentExercise.sequences}
                    currentIndex={currentSequenceIndex}
                    onSelect={setCurrentSequenceIndex}
                    onAdd={handleAddSequence}
                    onDelete={deleteSequence}
                    onUpdate={updateSequence}
                    isEditable={true}
                />

                {/* Center: Canvas Area */}
                <div className="flex-1 overflow-auto p-8 flex justify-center bg-gray-100 dark:bg-black/50">
                    <PadelCourt
                        sequence={currentSequence}
                        isEditable={true}
                        onElementMove={handleElementMove}
                        onElementAdd={handleElementAdd}
                        onArrowAdd={handleArrowAdd}
                        onElementDelete={handleElementDelete}
                    />
                </div>
            </div>
        </div>
    );
};

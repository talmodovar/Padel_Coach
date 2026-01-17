import React, { useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Rect } from 'react-konva';
import useImage from 'use-image';
import { PlayerElement } from './PlayerElement';
import { CoachElement } from './CoachElement';
import { BallElement } from './BallElement';
import { Arrow } from './Arrow';
import { Button } from '../UI/Button';
import { Users, UserCircle, Circle, MousePointer2, Trash2 } from 'lucide-react';
import { ELEMENT_COLORS, COUR_DIMENSIONS } from '../../utils/constants';

// Placeholder pour le terrain si l'image n'existe pas
const TerrainPlaceholder = ({ width, height }) => (
    <Rect width={width} height={height} fill="#4ade80" />
);

export const PadelCourt = ({
    sequence,
    isEditable = true,
    onElementMove,
    onElementAdd,
    onArrowAdd,
    onElementDelete
}) => {
    const [terrain] = useImage('/Terrain_padel_vu_dessus.jpg');
    const [selectedElement, setSelectedElement] = useState(null);
    const [isDrawingArrow, setIsDrawingArrow] = useState(false);
    const [arrowStart, setArrowStart] = useState(null);

    // Support suppression clavier
    React.useEffect(() => {
        const handleKeyDown = (e) => {
            if (!isEditable || !selectedElement) return;
            // Éviter suppression si on tape dans un input (titre par exemple)
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.key === 'Delete' || e.key === 'Backspace') {
                onElementDelete(selectedElement);
                setSelectedElement(null);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isEditable, selectedElement, onElementDelete]);

    const handleDragEnd = (e, elementId) => {
        if (!isEditable) return;
        const newPos = {
            x: e.target.x(),
            y: e.target.y()
        };
        onElementMove(elementId, newPos);
    };

    const handleStageClick = (e) => {
        const clickedOnEmpty = e.target === e.target.getStage();
        const isBackground = e.target.getParent()?.nodeType === 'Layer' || e.target.name() === 'background';

        if (clickedOnEmpty || isBackground) {
            setSelectedElement(null);
        }

        // Si mode dessin flèche
        if (isDrawingArrow && isEditable) {
            // Allow clicking almost anywhere to start/end arrow, 
            // but prefer background/empty space to avoid selecting elements accidentally
            // However, users might want to draw FROM a player TO a spot.

            const pos = e.target.getStage().getPointerPosition();

            // Adjust coordinates to be relative to stage if needed, but getPointerPosition is usually absolute to stage
            // We need to ensure we don't trigger selection logic if we are drawing

            if (!arrowStart) {
                setArrowStart(pos);
            } else {
                onArrowAdd({
                    id: `arrow-${Date.now()}`,
                    fromX: arrowStart.x,
                    fromY: arrowStart.y,
                    toX: pos.x,
                    toY: pos.y,
                    color: ELEMENT_COLORS.arrow,
                    strokeWidth: 3,
                    dashed: false
                });
                setArrowStart(null);
                setIsDrawingArrow(false);
            }
        }
    };

    const handleAddElement = (type) => {
        if (!isEditable) return;

        // Générer label automatique
        const existingCount = sequence?.elements?.filter(e => e.type === type).length || 0;
        let label = '';

        if (type === 'player_team1') {
            label = `J1-${existingCount + 1}`;
        } else if (type === 'player_team2') {
            label = `J2-${existingCount + 1}`;
        } else if (type === 'coach') {
            label = 'C';
        }

        onElementAdd({
            id: `${type}-${Date.now()}`,
            type,
            x: COUR_DIMENSIONS.width / 2, // Centre
            y: COUR_DIMENSIONS.height / 2,
            label,
            color: ELEMENT_COLORS[type] || ELEMENT_COLORS.ball
        });
    };

    // Compteurs
    const team1Count = sequence?.elements?.filter(e => e.type === 'player_team1').length || 0;
    const team2Count = sequence?.elements?.filter(e => e.type === 'player_team2').length || 0;
    const coachCount = sequence?.elements?.filter(e => e.type === 'coach').length || 0;
    const ballCount = sequence?.elements?.filter(e => e.type === 'ball').length || 0;

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            {isEditable && (
                <div className="flex flex-wrap gap-2 p-2 bg-white dark:bg-dark-card rounded-apple shadow-sm border border-gray-200 dark:border-gray-700">
                    <Button
                        variant="team1"
                        size="sm"
                        onClick={() => handleAddElement('player_team1')}
                        title="Ajouter Joueur Équipe 1"
                    >
                        <Users className="w-4 h-4 mr-1" />
                        + J1
                    </Button>

                    <Button
                        variant="team2"
                        size="sm"
                        onClick={() => handleAddElement('player_team2')}
                        title="Ajouter Joueur Équipe 2"
                    >
                        <Users className="w-4 h-4 mr-1" />
                        + J2
                    </Button>

                    <Button
                        variant="coach"
                        size="sm"
                        onClick={() => handleAddElement('coach')}
                        title="Ajouter Coach"
                    >
                        <UserCircle className="w-4 h-4 mr-1" />
                        + Coach
                    </Button>

                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => handleAddElement('ball')}
                        className="bg-ball hover:bg-ball-dark text-white border-none"
                        title="Ajouter Balle"
                    >
                        <Circle className="w-3 h-3 mr-1 fill-current" />
                        + Balle
                    </Button>

                    <div className="w-px h-8 bg-gray-300 dark:bg-gray-600 mx-1"></div>

                    <Button
                        variant={isDrawingArrow ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => {
                            setIsDrawingArrow(!isDrawingArrow);
                            setArrowStart(null);
                        }}
                    >
                        <MousePointer2 className="w-4 h-4 mr-1" />
                        {isDrawingArrow ? 'Mode Trajectoire Actif' : 'Trajectoire'}
                    </Button>

                    {selectedElement && (
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => {
                                onElementDelete(selectedElement);
                                setSelectedElement(null);
                            }}
                            className="ml-auto"
                        >
                            <Trash2 className="w-4 h-4 mr-1" />
                            Supprimer
                        </Button>
                    )}
                </div>
            )}

            <div className="relative overflow-hidden rounded-apple shadow-apple border-2 border-gray-300 dark:border-gray-700 bg-gray-200 dark:bg-gray-800">
                <Stage
                    width={COUR_DIMENSIONS.width}
                    height={COUR_DIMENSIONS.height}
                    onClick={handleStageClick}
                    className="bg-white"
                >
                    <Layer>
                        {/* Terrain de fond */}
                        {terrain ? (
                            <KonvaImage image={terrain} width={COUR_DIMENSIONS.width} height={COUR_DIMENSIONS.height} />
                        ) : (
                            <TerrainPlaceholder width={COUR_DIMENSIONS.width} height={COUR_DIMENSIONS.height} />
                        )}

                        {/* Flèches de trajectoire */}
                        {sequence?.arrows?.map(arrow => (
                            <Arrow
                                key={arrow.id}
                                arrow={arrow}
                                isSelected={selectedElement === arrow.id}
                                onClick={() => isEditable && setSelectedElement(arrow.id)}
                            />
                        ))}

                        {/* Éléments */}
                        {sequence?.elements?.map(element => {
                            const commonProps = {
                                key: element.id,
                                element: element,
                                isEditable: isEditable,
                                isSelected: selectedElement === element.id,
                                onDragEnd: (e) => handleDragEnd(e, element.id),
                                onClick: () => isEditable && setSelectedElement(element.id)
                            };

                            if (element.type === 'player_team1' || element.type === 'player_team2') {
                                return <PlayerElement {...commonProps} onDoubleClick={() => console.log('Edit label')} />;
                            } else if (element.type === 'coach') {
                                return <CoachElement {...commonProps} />;
                            } else if (element.type === 'ball') {
                                return <BallElement {...commonProps} />;
                            }
                            return null;
                        })}
                    </Layer>
                </Stage>

                {/* Overlay d'aide si mode flèche */}
                {isDrawingArrow && (
                    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-4 py-2 rounded-full text-sm pointer-events-none">
                        {arrowStart ? 'Cliquez sur le point d\'arrivée' : 'Cliquez sur le point de départ'}
                    </div>
                )}
            </div>

            {/* Compteurs */}
            <div className="flex flex-wrap gap-4 text-sm font-medium p-4 bg-white dark:bg-dark-card rounded-apple shadow-sm">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-team1"></div>
                    <span className="dark:text-white">{team1Count} Équipe 1</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-team2"></div>
                    <span className="dark:text-white">{team2Count} Équipe 2</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-coach"></div>
                    <span className="dark:text-white">{coachCount} Coach</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-ball"></div>
                    <span className="dark:text-white">{ballCount} Balle</span>
                </div>
            </div>
        </div>
    );
};

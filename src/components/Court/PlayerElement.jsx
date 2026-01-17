import React from 'react';
import { Group, Circle, Text, Rect } from 'react-konva';
import { ELEMENT_COLORS, ELEMENT_SIZES } from '../../utils/constants';

export const PlayerElement = ({
    element,
    isEditable,
    isSelected,
    onDragEnd,
    onClick,
    onDoubleClick
}) => {
    const color = element.type === 'player_team1'
        ? ELEMENT_COLORS.player_team1
        : ELEMENT_COLORS.player_team2;

    const size = ELEMENT_SIZES[element.type] || 25;

    return (
        <Group
            x={element.x}
            y={element.y}
            draggable={isEditable}
            onDragEnd={onDragEnd}
            onClick={onClick}
            onDblClick={onDoubleClick}
            onTap={onClick}
        >
            {/* Cercle joueur */}
            <Circle
                radius={size}
                fill={color}
                stroke={isSelected ? '#ffffff' : color}
                strokeWidth={isSelected ? 3 : 1}
                shadowColor="black"
                shadowBlur={10}
                shadowOpacity={0.4}
            />

            {/* Label (J1, P1, etc) */}
            <Text
                text={element.label}
                fontSize={12}
                fontStyle="bold"
                fill="#ffffff"
                align="center"
                verticalAlign="middle"
                offsetX={size}
                offsetY={5} // Ajustement visuel
                width={size * 2}
            />

            {/* Indicateur visuel d'équipe (carré) */}
            <Rect
                x={size - 10}
                y={-size + 2}
                width={16}
                height={16}
                fill={element.type === 'player_team1' ? '#3b82f6' : '#ef4444'}
                cornerRadius={3}
                stroke="white"
                strokeWidth={1}
            />
            <Text
                x={size - 10}
                y={-size + 2}
                text={element.type === 'player_team1' ? '1' : '2'}
                fontSize={10}
                fontStyle="bold"
                fill="#ffffff"
                width={16}
                height={16}
                align="center"
                verticalAlign="middle"
            />
        </Group>
    );
};

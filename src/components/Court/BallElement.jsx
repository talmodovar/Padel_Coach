import React from 'react';
import { Group, Circle } from 'react-konva';
import { ELEMENT_COLORS, ELEMENT_SIZES } from '../../utils/constants';

export const BallElement = ({
    element,
    isEditable,
    isSelected,
    onDragEnd,
    onClick
}) => {
    const color = ELEMENT_COLORS.ball;
    const size = ELEMENT_SIZES.ball;

    return (
        <Group
            x={element.x}
            y={element.y}
            draggable={isEditable}
            onDragEnd={onDragEnd}
            onClick={onClick}
            onTap={onClick}
        >
            {/* Balle JAUNE */}
            <Circle
                radius={size}
                fill={color}
                stroke="#ca8a04"
                strokeWidth={1}
                shadowBlur={5}
                shadowOpacity={0.3}
            />

            {/* Reflet pour effet 3D */}
            <Circle
                x={-3}
                y={-3}
                radius={size * 0.3}
                fill="#ffffff"
                opacity={0.6}
            />

            {isSelected && (
                <Circle
                    radius={size + 4}
                    stroke="#ffffff"
                    strokeWidth={2}
                    dash={[2, 2]}
                />
            )}
        </Group>
    );
};

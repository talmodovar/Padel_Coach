import React from 'react';
import { Group, Circle, Text } from 'react-konva';
import { ELEMENT_COLORS, ELEMENT_SIZES } from '../../utils/constants';

export const CoachElement = ({
    element,
    isEditable,
    isSelected,
    onDragEnd,
    onClick
}) => {
    const color = ELEMENT_COLORS.coach;
    const size = ELEMENT_SIZES.coach;

    return (
        <Group
            x={element.x}
            y={element.y}
            draggable={isEditable}
            onDragEnd={onDragEnd}
            onClick={onClick}
            onTap={onClick}
        >
            <Circle
                radius={size}
                fill={color}
                stroke={isSelected ? '#ffffff' : '#d97706'}
                strokeWidth={isSelected ? 3 : 2}
                shadowColor="black"
                shadowBlur={10}
                shadowOpacity={0.4}
            />

            <Text
                text="C"
                fontSize={18}
                fontStyle="bold"
                fill="#ffffff"
                align="center"
                verticalAlign="middle"
                offsetX={size}
                offsetY={9}
                width={size * 2}
            />
        </Group>
    );
};

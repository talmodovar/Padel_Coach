import React from 'react';
import { Arrow as KonvaArrow } from 'react-konva';

export const Arrow = ({ arrow, isSelected, onClick }) => {
    return (
        <KonvaArrow
            points={[arrow.fromX, arrow.fromY, arrow.toX, arrow.toY]}
            pointerLength={10}
            pointerWidth={10}
            fill={arrow.color}
            stroke={arrow.color}
            strokeWidth={arrow.strokeWidth || 3}
            dash={arrow.dashed ? [10, 10] : []}
            opacity={0.8}
            onClick={(e) => {
                e.cancelBubble = true;
                onClick(e);
            }}
            onTap={(e) => {
                e.cancelBubble = true;
                onClick(e);
            }}
            shadowColor="black"
            shadowBlur={isSelected ? 5 : 0}
            shadowOpacity={0.3}
            hitStrokeWidth={20} // Make it easier to click
        />
    );
};

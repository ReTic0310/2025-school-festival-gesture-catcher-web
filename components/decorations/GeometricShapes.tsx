'use client';

/**
 * GeometricShapes Component
 *
 * Geometric shapes inspired by the design reference
 * Features: circles, triangles, diamonds, waves, dots, and white frames
 */

import { useEffect, useState } from 'react';

interface Shape {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  type: 'circle' | 'triangle' | 'diamond' | 'wave' | 'dots' | 'frame' | 'small-circle';
  rotation: number;
  opacity: number;
  color: string;
  filled?: boolean;
}

interface GeometricShapesProps {
  count?: number;
}

const COLORS = [
  '#FFFFFF', // white (main)
  '#FFA8D5', // more vibrant pink
  '#A8E8CF', // more vibrant mint
  '#D0A8E8', // more vibrant lavender
  '#FFC0E0', // more vibrant light pink
  '#B8E0FF', // more vibrant light blue
];

export function GeometricShapes({ count = 25 }: GeometricShapesProps) {
  const [shapes, setShapes] = useState<Shape[]>([]);

  useEffect(() => {
    const shapeTypes: Shape['type'][] = ['circle', 'triangle', 'diamond', 'wave', 'dots', 'frame', 'small-circle'];

    const shapeArray: Shape[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      x: (i * 37) % 100,
      y: (i * 47) % 100,
      size: 30 + Math.random() * 60, // Smaller max size
      duration: 6 + Math.random() * 6,
      delay: Math.random() * 3,
      type: shapeTypes[Math.floor(Math.random() * shapeTypes.length)],
      rotation: Math.random() * 360,
      opacity: 0.4 + Math.random() * 0.5, // Even more visible
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      filled: false, // No filled shapes - all outlines only
    }));

    setShapes(shapeArray);
  }, [count]);

  const renderShape = (shape: Shape) => {
    const { type, size, color, rotation, opacity, filled } = shape;

    switch (type) {
      case 'circle':
        return (
          <svg width={size} height={size} style={{ opacity }}>
            <circle
              cx={size / 2}
              cy={size / 2}
              r={size / 2 - 3}
              fill={filled ? color : 'none'}
              stroke={color}
              strokeWidth="3"
            />
          </svg>
        );

      case 'small-circle':
        return (
          <svg width={size / 3} height={size / 3} style={{ opacity }}>
            <circle
              cx={size / 6}
              cy={size / 6}
              r={size / 6 - 2}
              fill="none"
              stroke={color}
              strokeWidth="2"
            />
          </svg>
        );

      case 'triangle':
        return (
          <svg width={size} height={size} style={{ opacity, transform: `rotate(${rotation}deg)` }}>
            <polygon
              points={`${size / 2},3 ${size - 3},${size - 3} 3,${size - 3}`}
              fill={filled ? color : 'none'}
              stroke={color}
              strokeWidth="3"
            />
          </svg>
        );

      case 'diamond':
        return (
          <svg width={size} height={size} style={{ opacity, transform: `rotate(${rotation}deg)` }}>
            <polygon
              points={`${size / 2},3 ${size - 3},${size / 2} ${size / 2},${size - 3} 3,${size / 2}`}
              fill="none"
              stroke={color}
              strokeWidth="3"
            />
          </svg>
        );

      case 'wave':
        return (
          <svg width={size} height={size / 3} style={{ opacity }}>
            <path
              d={`M 0 ${size / 6} Q ${size / 4} 0, ${size / 2} ${size / 6} T ${size} ${size / 6}`}
              fill="none"
              stroke={color}
              strokeWidth="3"
            />
          </svg>
        );

      case 'dots':
        const dotSize = 4;
        const spacing = 10;
        return (
          <svg width={size / 2} height={size / 2} style={{ opacity }}>
            {Array.from({ length: 3 }).map((_, row) =>
              Array.from({ length: 3 }).map((_, col) => (
                <circle
                  key={`${row}-${col}`}
                  cx={col * spacing + dotSize}
                  cy={row * spacing + dotSize}
                  r={dotSize / 2}
                  fill={color}
                />
              ))
            )}
          </svg>
        );

      case 'frame':
        return (
          <svg width={size * 1.5} height={size} style={{ opacity }}>
            <rect
              x="3"
              y="3"
              width={size * 1.5 - 6}
              height={size - 6}
              fill="none"
              stroke={color}
              strokeWidth="3"
            />
          </svg>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {shapes.map((shape) => (
        <div
          key={shape.id}
          className="absolute animate-float"
          style={{
            left: `${shape.x}%`,
            top: `${shape.y}%`,
            animationDuration: `${shape.duration}s`,
            animationDelay: `${shape.delay}s`,
          }}
        >
          {renderShape(shape)}
        </div>
      ))}
    </div>
  );
}

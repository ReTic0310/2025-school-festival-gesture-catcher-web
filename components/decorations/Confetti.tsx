'use client';

/**
 * Confetti Component
 *
 * Animated confetti pieces falling naturally across the screen
 */

import { useEffect, useState } from 'react';

interface ConfettiPiece {
  id: number;
  left: number;
  delay: number;
  duration: number;
  color: string;
  size: number;
  shape: 'circle' | 'square' | 'triangle';
}

interface ConfettiProps {
  count?: number;
  colors?: string[];
}

// Softer, more unified pastel colors
const DEFAULT_COLORS = [
  '#B8E0FF', // soft blue
  '#FFD6D9', // soft pink
  '#FFF8B8', // soft yellow
  '#C8F0E0', // soft mint
  '#E6D5F5', // soft purple
  '#FFE3CC', // soft peach
];

export function Confetti({ count = 50, colors = DEFAULT_COLORS }: ConfettiProps) {
  const [pieces, setPieces] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    const confettiPieces: ConfettiPiece[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      // Distribute evenly across width
      left: (i * 13) % 100,
      // Stagger delays for continuous effect
      delay: (i * 0.15) % 6,
      // Varied durations for natural fall
      duration: 4 + Math.random() * 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: 6 + Math.random() * 10,
      shape: ['circle', 'square', 'triangle'][Math.floor(Math.random() * 3)] as 'circle' | 'square' | 'triangle',
    }));

    setPieces(confettiPieces);
  }, [count, colors]);

  const getShapeStyle = (shape: string, size: number) => {
    switch (shape) {
      case 'circle':
        return { borderRadius: '50%' };
      case 'triangle':
        return {
          width: 0,
          height: 0,
          borderLeft: `${size / 2}px solid transparent`,
          borderRight: `${size / 2}px solid transparent`,
          borderBottom: `${size}px solid currentColor`,
          backgroundColor: 'transparent',
        };
      default:
        return { borderRadius: '2px' };
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          className="absolute animate-confetti"
          style={{
            left: `${piece.left}%`,
            top: '-10vh',
            width: piece.shape !== 'triangle' ? `${piece.size}px` : 'auto',
            height: piece.shape !== 'triangle' ? `${piece.size}px` : 'auto',
            backgroundColor: piece.shape !== 'triangle' ? piece.color : 'transparent',
            color: piece.color,
            animationDelay: `${piece.delay}s`,
            animationDuration: `${piece.duration}s`,
            ...getShapeStyle(piece.shape, piece.size),
          }}
        />
      ))}
    </div>
  );
}

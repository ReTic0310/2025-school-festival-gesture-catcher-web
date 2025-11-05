'use client';

/**
 * FloatingStars Component
 *
 * Animated floating stars distributed across the entire screen
 */

import { useEffect, useState } from 'react';

interface Star {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
  emoji: string;
  opacity: number;
}

interface FloatingStarsProps {
  count?: number;
}

const STAR_EMOJIS = ['⭐', '✨', '🌟', '💫', '⚡'];

export function FloatingStars({ count = 20 }: FloatingStarsProps) {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    const starArray: Star[] = Array.from({ length: count }, (_, i) => ({
      id: i,
      // Ensure stars are distributed across entire screen
      x: (i * 37) % 100, // More even distribution
      y: (i * 47) % 100, // Prime numbers for better spread
      size: 16 + Math.random() * 24,
      duration: 3 + Math.random() * 3,
      delay: Math.random() * 3,
      emoji: STAR_EMOJIS[Math.floor(Math.random() * STAR_EMOJIS.length)],
      opacity: 0.2 + Math.random() * 0.3, // Varied opacity for depth
    }));

    setStars(starArray);
  }, [count]);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute animate-float"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            fontSize: `${star.size}px`,
            animationDuration: `${star.duration}s`,
            animationDelay: `${star.delay}s`,
            opacity: star.opacity,
          }}
        >
          {star.emoji}
        </div>
      ))}
    </div>
  );
}

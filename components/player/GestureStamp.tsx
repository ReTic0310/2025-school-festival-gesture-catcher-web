'use client';

/**
 * Gesture Stamp Component
 *
 * Displays gesture recognition with stamp-like animation effect
 */

import { useEffect, useState } from 'react';
import type { RecognitionResult } from '@/types/ros';

interface GestureStampProps {
  recognition: RecognitionResult | null;
  gameState: string;
}

// Gesture label and emoji mapping
const gestureMap: Record<string, { label: string; emoji: string }> = {
  forward: { label: 'てまえ！！', emoji: '👇' },
  backward: { label: 'おく！！', emoji: '👆' },
  left: { label: 'ひだり！！', emoji: '👈' },
  right: { label: 'みぎ！！', emoji: '👉' },
  up: { label: 'たおす！！', emoji: '☝️' },
  down: { label: 'あげる！！', emoji: '👇' },
  grab: { label: 'つかむ！！', emoji: '✊' },
  release: { label: 'はなす！！', emoji: '✋' },
  none: { label: '', emoji: '' },
};

export function GestureStamp({ recognition, gameState }: GestureStampProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [currentGesture, setCurrentGesture] = useState<string>('none');
  const [animationPhase, setAnimationPhase] = useState<'in' | 'hold' | 'out'>('in');

  useEffect(() => {
    // Only show during running or paused state
    if (gameState !== 'running' && gameState !== 'paused') {
      setIsVisible(false);
      return;
    }

    // Show stamp when gesture is detected (not 'none')
    if (recognition && recognition.gesture !== 'none' && recognition.gesture !== currentGesture) {
      setCurrentGesture(recognition.gesture);
      setIsVisible(true);
      setAnimationPhase('in');

      // Stamp animation timeline
      const phaseTimers: NodeJS.Timeout[] = [];

      // Phase 1: Fade in + Stamp (0.15s)
      phaseTimers.push(
        setTimeout(() => {
          setAnimationPhase('hold');
        }, 150)
      );

      // Phase 2: Hold display (0.7s)
      phaseTimers.push(
        setTimeout(() => {
          setAnimationPhase('out');
        }, 850) // 150 + 700
      );

      // Phase 3: Fade out (0.2s)
      phaseTimers.push(
        setTimeout(() => {
          setIsVisible(false);
        }, 1050) // 150 + 700 + 200
      );

      return () => {
        phaseTimers.forEach((timer) => clearTimeout(timer));
      };
    }
  }, [recognition, gameState, currentGesture]);

  if (!isVisible || !recognition || recognition.gesture === 'none') {
    return null;
  }

  const gestureData = gestureMap[recognition.gesture] || { label: '', emoji: '' };

  // Animation classes based on phase
  const getAnimationClass = () => {
    switch (animationPhase) {
      case 'in':
        return 'animate-stamp-in';
      case 'hold':
        return 'scale-100 rotate-0 opacity-100';
      case 'out':
        return 'animate-stamp-out';
      default:
        return '';
    }
  };

  return (
    <>
      {/* Full-screen blur overlay */}
      <div className="fixed inset-0 z-40 backdrop-blur-lg bg-black/10 animate-fade-in" />

      {/* Stamp display */}
      <div className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none">
        <div className={`flex flex-col items-center gap-6 ${getAnimationClass()}`}>
          {/* Emoji */}
          <div className="text-[200px] leading-none select-none">
            {gestureData.emoji}
          </div>

          {/* Text */}
          <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl px-16 py-8 border-4 border-white/70">
            <p className="text-7xl font-black text-gray-800 tracking-wider whitespace-nowrap">
              {gestureData.label}
            </p>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes stamp-in {
          0% {
            transform: scale(0) rotate(-15deg);
            opacity: 0;
          }
          70% {
            transform: scale(1.2) rotate(5deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
        }

        @keyframes stamp-out {
          0% {
            transform: scale(1) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: scale(1) rotate(0deg);
            opacity: 0;
          }
        }

        @keyframes fade-in {
          0% {
            opacity: 0;
          }
          100% {
            opacity: 1;
          }
        }

        .animate-stamp-in {
          animation: stamp-in 0.15s cubic-bezier(0.68, -0.55, 0.265, 1.55) forwards;
        }

        .animate-stamp-out {
          animation: stamp-out 0.2s ease-out forwards;
        }

        .animate-fade-in {
          animation: fade-in 0.15s ease-out forwards;
        }
      `}</style>
    </>
  );
}

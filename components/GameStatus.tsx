'use client';

/**
 * Game Status Component
 *
 * Displays current game state and remaining time
 */

import type { GameState } from '@/types/ros';

interface GameStatusProps {
  state: GameState;
  remainingTime: number;
}

export function GameStatus({ state, remainingTime }: GameStatusProps) {
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getStateColor = (state: GameState): string => {
    switch (state) {
      case 'idle':
        return 'bg-gray-500';
      case 'countdown':
        return 'bg-yellow-500';
      case 'running':
        return 'bg-green-500';
      case 'paused':
        return 'bg-orange-500';
      case 'stopped':
        return 'bg-red-500';
      case 'finished':
        return 'bg-blue-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStateLabel = (state: GameState): string => {
    return state.toUpperCase();
  };

  return (
    <div className="space-y-4 p-6 rounded-lg bg-white dark:bg-gray-900 shadow-lg">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Game Status</h2>
        <span
          className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getStateColor(
            state
          )}`}
        >
          {getStateLabel(state)}
        </span>
      </div>

      <div className="text-center">
        <div className="text-5xl font-mono font-bold">
          {formatTime(remainingTime)}
        </div>
        <p className="text-sm text-gray-500 mt-2">
          {remainingTime > 0 ? 'Remaining Time' : 'Time Expired'}
        </p>
      </div>
    </div>
  );
}

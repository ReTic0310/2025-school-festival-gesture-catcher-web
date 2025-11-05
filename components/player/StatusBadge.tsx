'use client';

/**
 * StatusBadge Component
 *
 * Displays current game state with color coding
 */

import type { GameState } from '@/types/ros';

interface StatusBadgeProps {
  state: GameState;
}

export function StatusBadge({ state }: StatusBadgeProps) {
  const stateConfig: Record<GameState, { label: string; color: string; emoji: string }> = {
    idle: { label: '待機中', color: 'bg-gray-200 text-gray-700', emoji: '😴' },
    countdown: { label: 'カウントダウン', color: 'bg-yellow-200 text-yellow-800', emoji: '⏳' },
    running: { label: 'ゲーム中', color: 'bg-green-200 text-green-800', emoji: '🎮' },
    paused: { label: '一時停止', color: 'bg-orange-200 text-orange-800', emoji: '⏸️' },
    stopped: { label: '停止', color: 'bg-red-200 text-red-800', emoji: '🛑' },
    finished: { label: '終了', color: 'bg-purple-200 text-purple-800', emoji: '🎉' },
  };

  const config = stateConfig[state];

  return (
    <div
      className={`inline-flex items-center gap-3 px-6 py-3 rounded-full text-2xl font-bold ${config.color} shadow-lg animate-pulse-soft`}
    >
      <span className="text-3xl">{config.emoji}</span>
      <span>{config.label}</span>
    </div>
  );
}

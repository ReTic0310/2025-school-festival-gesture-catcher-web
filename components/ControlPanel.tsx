'use client';

/**
 * Control Panel Component
 *
 * Game control buttons and settings
 */

import { useState } from 'react';
import type { GameState } from '@/types/ros';

interface ControlPanelProps {
  state: GameState;
  isConnected: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onSetCountdown: (seconds: number) => void;
  onSetDuration: (seconds: number) => void;
  onAdjustTime: (adjustment: number) => void;
}

export function ControlPanel({
  state,
  isConnected,
  onStart,
  onPause,
  onResume,
  onStop,
  onSetCountdown,
  onSetDuration,
  onAdjustTime,
}: ControlPanelProps) {
  const [countdown, setCountdown] = useState(3);
  const [duration, setDuration] = useState(120);

  const handleSetCountdown = () => {
    onSetCountdown(countdown);
  };

  const handleSetDuration = () => {
    onSetDuration(duration);
  };

  const canStart = state === 'idle' && isConnected;
  const canPause = state === 'running' && isConnected;
  const canResume = state === 'paused' && isConnected;
  const canStop = ['running', 'paused', 'countdown'].includes(state) && isConnected;
  const canAdjust = ['running', 'paused'].includes(state) && isConnected;
  const canConfigure = state === 'idle' && isConnected;

  return (
    <div className="space-y-6 p-6 rounded-lg bg-white dark:bg-gray-900 shadow-lg">
      <h2 className="text-lg font-semibold">Control Panel</h2>

      {/* Game Control Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={onStart}
          disabled={!canStart}
          className="px-4 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          Start
        </button>
        <button
          onClick={onPause}
          disabled={!canPause}
          className="px-4 py-3 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          Pause
        </button>
        <button
          onClick={onResume}
          disabled={!canResume}
          className="px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          Resume
        </button>
        <button
          onClick={onStop}
          disabled={!canStop}
          className="px-4 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          Stop
        </button>
      </div>

      {/* Time Adjustment */}
      {canAdjust && (
        <div className="space-y-2">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Adjust Time
          </h3>
          <div className="flex gap-3">
            <button
              onClick={() => onAdjustTime(-10)}
              className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white font-medium rounded-lg transition-colors"
            >
              -10s
            </button>
            <button
              onClick={() => onAdjustTime(10)}
              className="flex-1 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-lg transition-colors"
            >
              +10s
            </button>
          </div>
        </div>
      )}

      {/* Settings (idle state only) */}
      {canConfigure && (
        <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Settings
          </h3>

          {/* Countdown Duration */}
          <div className="space-y-2">
            <label className="block text-sm text-gray-600 dark:text-gray-400">
              Countdown (seconds)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="1"
                max="60"
                value={countdown}
                onChange={(e) => setCountdown(Number(e.target.value))}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
              />
              <button
                onClick={handleSetCountdown}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                Set
              </button>
            </div>
          </div>

          {/* Game Duration */}
          <div className="space-y-2">
            <label className="block text-sm text-gray-600 dark:text-gray-400">
              Duration (seconds)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                min="10"
                max="600"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
              />
              <button
                onClick={handleSetDuration}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                Set
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

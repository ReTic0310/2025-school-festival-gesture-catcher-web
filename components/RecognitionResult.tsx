'use client';

/**
 * Recognition Result Component
 *
 * Displays VideoMAE gesture recognition results with confidence bar
 */

import type { RecognitionResult } from '@/types/ros';

interface RecognitionResultProps {
  result: RecognitionResult | null;
}

export function RecognitionResult({ result }: RecognitionResultProps) {
  if (!result) {
    return (
      <div className="space-y-4 p-6 rounded-lg bg-white dark:bg-gray-900 shadow-lg">
        <h2 className="text-lg font-semibold">Gesture Recognition</h2>
        <div className="text-center text-gray-400 py-8">
          <p>No gesture detected</p>
        </div>
      </div>
    );
  }

  const getGestureColor = (gesture: string): string => {
    const gestureColors: Record<string, string> = {
      up: 'text-blue-500',
      down: 'text-indigo-500',
      left: 'text-purple-500',
      right: 'text-pink-500',
      forward: 'text-green-500',
      backward: 'text-yellow-500',
      grab: 'text-orange-500',
      release: 'text-red-500',
      none: 'text-gray-500',
    };
    return gestureColors[gesture.toLowerCase()] || 'text-gray-500';
  };

  const getConfidenceColor = (confidence: number): string => {
    if (confidence >= 80) return 'bg-green-500';
    if (confidence >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getGestureEmoji = (gesture: string): string => {
    const gestureEmojis: Record<string, string> = {
      up: '👆',
      down: '👇',
      left: '👈',
      right: '👉',
      forward: '👋',
      backward: '🤚',
      grab: '✊',
      release: '🖐️',
      none: '🙅',
    };
    return gestureEmojis[gesture.toLowerCase()] || '❓';
  };

  return (
    <div className="space-y-4 p-6 rounded-lg bg-white dark:bg-gray-900 shadow-lg">
      <h2 className="text-lg font-semibold">Gesture Recognition</h2>

      {/* Gesture Display */}
      <div className="text-center py-6">
        <div className="text-6xl mb-4">
          {getGestureEmoji(result.gesture)}
        </div>
        <div className={`text-3xl font-bold ${getGestureColor(result.gesture)}`}>
          {result.gesture.toUpperCase()}
        </div>
      </div>

      {/* Confidence Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600 dark:text-gray-400">Confidence</span>
          <span className="font-bold">{result.confidence.toFixed(1)}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
          <div
            className={`h-full ${getConfidenceColor(result.confidence)} transition-all duration-300`}
            style={{ width: `${result.confidence}%` }}
          />
        </div>
      </div>

      {/* Confidence Level Text */}
      <div className="text-center text-sm">
        {result.confidence >= 80 && (
          <span className="text-green-600 dark:text-green-400 font-medium">
            High Confidence
          </span>
        )}
        {result.confidence >= 60 && result.confidence < 80 && (
          <span className="text-yellow-600 dark:text-yellow-400 font-medium">
            Medium Confidence
          </span>
        )}
        {result.confidence < 60 && (
          <span className="text-red-600 dark:text-red-400 font-medium">
            Low Confidence
          </span>
        )}
      </div>
    </div>
  );
}

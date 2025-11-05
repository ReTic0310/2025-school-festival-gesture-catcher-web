'use client';

/**
 * Connection Indicator Component
 *
 * Displays the current ROS connection status
 */

interface ConnectionIndicatorProps {
  connected: boolean;
}

export function ConnectionIndicator({ connected }: ConnectionIndicatorProps) {
  return (
    <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800">
      <div
        className={`w-3 h-3 rounded-full ${
          connected ? 'bg-green-500' : 'bg-red-500'
        } animate-pulse`}
      />
      <span className="text-sm font-medium">
        {connected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
}

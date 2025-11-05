'use client';

/**
 * CircularTimer Component
 *
 * Circular progress timer with animated ring
 */

interface CircularTimerProps {
  remainingTime: number;
  totalTime: number;
  size?: number;
  strokeWidth?: number;
  children?: React.ReactNode;
}

export function CircularTimer({
  remainingTime,
  totalTime,
  size = 300,
  strokeWidth = 20,
  children,
}: CircularTimerProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = totalTime > 0 ? remainingTime / totalTime : 0;
  const strokeDashoffset = circumference * (1 - progress);

  // Color based on remaining time - soft pastel colors
  const getColor = () => {
    if (progress > 0.5) return '#C8F0E0'; // soft mint (safe)
    if (progress > 0.25) return '#FFF9C4'; // soft yellow (warning)
    return '#FFD6E8'; // soft pink (urgent)
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#E5E7EB"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getColor()}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear"
        />
      </svg>

      {/* Content inside timer */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        {children || (
          <>
            <div className="text-6xl font-extrabold text-gray-800">
              {formatTime(remainingTime)}
            </div>
            <div className="text-xl font-medium text-gray-600 mt-2">
              残り時間
            </div>
          </>
        )}
      </div>
    </div>
  );
}

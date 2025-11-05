'use client';

/**
 * GradientBackground Component
 *
 * Pastel gradient background inspired by the geometric design reference
 * Colors: Pink -> Cream -> Mint Green
 */

interface GradientBackgroundProps {
  animated?: boolean;
  children?: React.ReactNode;
}

export function GradientBackground({
  animated = true,
  children,
}: GradientBackgroundProps) {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* Main pastel gradient: Pink -> Cream -> Mint (richest version) */}
      <div
        className={`absolute inset-0 bg-gradient-to-br from-[#FF9FD0] via-[#FFE0A8] to-[#9FE5C8] ${
          animated ? 'animate-gradient' : ''
        }`}
      />

      {/* Overlay gradients for depth (richest saturation) */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[#D89FE5]/55 via-transparent to-[#9FDDC8]/55" />
      <div className="absolute inset-0 bg-gradient-to-tl from-[#FFB8DD]/45 via-transparent to-[#B8E8DD]/45" />

      <div className="relative z-10">{children}</div>
    </div>
  );
}

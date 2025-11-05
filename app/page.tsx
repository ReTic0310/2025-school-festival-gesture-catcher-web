'use client';

/**
 * Root Page - Landing page with navigation
 *
 * Simple, clean interface inspired by geometric design
 */

import Link from 'next/link';
import { GradientBackground } from '@/components/decorations/GradientBackground';
import { GeometricShapes } from '@/components/decorations/GeometricShapes';

export default function Home() {
  return (
    <GradientBackground animated>
      <GeometricShapes count={30} />

      <div className="min-h-screen flex flex-col items-center justify-center p-8">
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-8xl font-black mb-6 text-white tracking-wider drop-shadow-lg">
            GESTURE
            <br />
            CATCHER
          </h1>
          <p className="text-2xl font-medium text-gray-700">
            体で操るUFOキャッチャー
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full mb-16">
          {/* Play Button */}
          <Link href="/player/opening">
            <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-12 hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border-4 border-white/50">
              <div className="relative z-10 text-center">
                <h2 className="text-4xl font-bold mb-2 text-gray-800">
                  PLAY
                </h2>
                <p className="text-lg text-gray-600">
                  ゲームをスタート
                </p>
              </div>
            </div>
          </Link>

          {/* Settings Button */}
          <Link href="/admin">
            <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-12 hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer border-4 border-white/50">
              <div className="relative z-10 text-center">
                <h2 className="text-4xl font-bold mb-2 text-gray-800">
                  SETTINGS
                </h2>
                <p className="text-lg text-gray-600">
                  ゲームの管理
                </p>
              </div>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <footer className="text-center">
          <p className="text-xl font-bold text-gray-700">
            富山高専文化祭 2025
          </p>
          <p className="text-sm text-gray-600 mt-1">
            National Institute of Technology, Toyama College Festival
          </p>
        </footer>
      </div>
    </GradientBackground>
  );
}

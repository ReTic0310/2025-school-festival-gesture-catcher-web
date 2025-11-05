'use client';

/**
 * Opening Screen (Player View)
 *
 * Clean title screen for audience display
 */

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useGameState } from '@/hooks/useGameState';
import { GradientBackground } from '@/components/decorations/GradientBackground';
import { GeometricShapes } from '@/components/decorations/GeometricShapes';

export default function OpeningScreen() {
  const router = useRouter();
  const [showContent, setShowContent] = useState(false);

  // Check for test mode
  const [testMode, setTestMode] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTestMode(params.get('test') === 'true');
  }, []);

  const { gameState } = useGameState(testMode);

  useEffect(() => {
    // Fade in content
    setTimeout(() => setShowContent(true), 300);
  }, []);

  // Auto-redirect to play screen when countdown starts
  useEffect(() => {
    if (gameState === 'countdown') {
      router.push('/player/play' + (testMode ? '?test=true' : ''));
    }
  }, [gameState, router, testMode]);

  return (
    <GradientBackground animated>
      <GeometricShapes count={35} />

      <div
        className={`flex flex-col items-center justify-center min-h-screen px-8 transition-all duration-1000 ${
          showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        {/* Title */}
        <div className="text-center mb-20">
          <h1 className="text-9xl font-black mb-8 text-white tracking-wider drop-shadow-lg">
            GESTURE
            <br />
            CATCHER
          </h1>

          <p className="text-3xl font-medium text-gray-700 mb-6">
            体で操るUFOキャッチャー
          </p>

          <p className="text-xl text-gray-600">
            あなたのジェスチャーでロボットアームを動かそう
          </p>
        </div>

        {/* Waiting indicator */}
        <div className="mb-20 text-center">
          <p className="text-2xl font-medium text-gray-700 mb-4">
            ゲーム開始を待機中...
          </p>
          <div className="flex items-center gap-3 justify-center">
            <div className="w-4 h-4 rounded-full bg-white/70 animate-bounce"></div>
            <div className="w-4 h-4 rounded-full bg-white/70 animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-4 h-4 rounded-full bg-white/70 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-gray-700">
          <p className="text-sm font-medium mb-2">Presented by</p>
          <p className="text-2xl font-bold">
            富山高専文化祭 2025
          </p>
          <p className="text-sm text-gray-600 mt-1">
            National Institute of Technology, Toyama College Festival
          </p>
        </div>
      </div>
    </GradientBackground>
  );
}

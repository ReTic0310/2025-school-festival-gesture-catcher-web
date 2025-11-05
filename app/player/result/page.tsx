'use client';

/**
 * Result Screen (Player View)
 *
 * Clean result display for audience
 */

import { useRouter } from 'next/navigation';
import { GradientBackground } from '@/components/decorations/GradientBackground';
import { GeometricShapes } from '@/components/decorations/GeometricShapes';
import { useState, useEffect } from 'react';
import type { PlayData } from '@/types/ros';

export default function ResultScreen() {
  const router = useRouter();
  const [showContent, setShowContent] = useState(false);
  const [animatedScore, setAnimatedScore] = useState(0);

  // Load actual play data from localStorage
  const [playData, setPlayData] = useState<PlayData | null>(null);

  useEffect(() => {
    const data = localStorage.getItem('gesture_catcher_play_data');
    if (data) {
      setPlayData(JSON.parse(data));
    }
  }, []);

  // Calculate stats from actual play data
  const gestureCount = playData?.gestures.length || 0;
  const averageConfidence = playData?.gestures.length
    ? Math.round(playData.gestures.reduce((sum, g) => sum + g.confidence, 0) / playData.gestures.length)
    : 0;
  const finalScore = averageConfidence;
  const accuracy = averageConfidence;

  useEffect(() => {
    // Fade in content
    setTimeout(() => setShowContent(true), 300);

    // Animate score counting
    let current = 0;
    const increment = finalScore / 50;
    const timer = setInterval(() => {
      current += increment;
      if (current >= finalScore) {
        current = finalScore;
        clearInterval(timer);
      }
      setAnimatedScore(Math.floor(current));
    }, 30);

    return () => clearInterval(timer);
  }, [finalScore]);

  return (
    <GradientBackground animated>
      <GeometricShapes count={40} />

      <div
        className={`min-h-screen flex flex-col items-center justify-center p-8 transition-all duration-1000 ${
          showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
        }`}
      >
        {/* Title */}
        <h1 className="text-8xl font-black mb-16 text-white drop-shadow-lg tracking-wider">
          RESULT
        </h1>

        {/* Results Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 w-full max-w-5xl">
          {/* AI Recognition Rate */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl p-8 text-center border-4 border-white/50">
            <h3 className="text-lg font-bold text-gray-700 mb-3">AI Recognition Rate</h3>
            <p className="text-6xl font-black text-gray-800">
              {animatedScore}%
            </p>
          </div>

          {/* Gesture Count */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl p-8 text-center border-4 border-white/50">
            <h3 className="text-lg font-bold text-gray-700 mb-3">Gesture Count</h3>
            <p className="text-6xl font-black text-gray-800">
              {gestureCount}
            </p>
          </div>

          {/* Accuracy */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-xl p-8 text-center border-4 border-white/50">
            <h3 className="text-lg font-bold text-gray-700 mb-3">Accuracy</h3>
            <p className="text-6xl font-black text-gray-800">
              {accuracy}%
            </p>
          </div>
        </div>

        {/* Achievement Message */}
        <div className="mb-12 text-center">
          <p className="text-2xl font-bold text-gray-700">
            素晴らしいパフォーマンス!
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-6 mb-12">
          <button
            onClick={() => router.push('/player/play')}
            className="px-10 py-4 text-xl font-bold text-white bg-gray-700 hover:bg-gray-800 rounded-xl shadow-xl transition-all duration-300 hover:scale-105"
          >
            もう一度挑戦
          </button>

          <button
            onClick={() => router.push('/player/opening')}
            className="px-10 py-4 text-xl font-bold text-white bg-gray-700 hover:bg-gray-800 rounded-xl shadow-xl transition-all duration-300 hover:scale-105"
          >
            タイトルに戻る
          </button>
        </div>

        {/* Footer Message */}
        <div className="text-center text-gray-700">
          <p className="text-lg font-medium mb-2">
            ご参加ありがとうございました!
          </p>
          <p className="text-xl font-bold">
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

'use client';

/**
 * Play Screen (Player View)
 *
 * Clean gameplay screen for audience display
 */

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useGameState } from '@/hooks/useGameState';
import { GradientBackground } from '@/components/decorations/GradientBackground';
import { GeometricShapes } from '@/components/decorations/GeometricShapes';
import { CircularTimer } from '@/components/player/CircularTimer';
import { StatusBadge } from '@/components/player/StatusBadge';
import { GestureStamp } from '@/components/player/GestureStamp';
import type { PlayData } from '@/types/ros';

export default function PlayScreen() {
  const router = useRouter();

  // Check for test mode
  const [testMode, setTestMode] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTestMode(params.get('test') === 'true');
  }, []);

  const { gameState, remainingTime, gameInfo, recognition, isConnected } = useGameState(testMode);
  const playDataRef = useRef<PlayData>({ gestures: [], startTime: 0, endTime: 0 });

  // Initialize play data when game starts
  useEffect(() => {
    if (gameState === 'running' && playDataRef.current.startTime === 0) {
      playDataRef.current = {
        gestures: [],
        startTime: Date.now(),
        endTime: 0,
      };
    }
  }, [gameState]);

  // Record recognition data during gameplay
  useEffect(() => {
    if (gameState === 'running' && recognition && recognition.gesture !== 'none') {
      playDataRef.current.gestures.push({ ...recognition });
    }
  }, [gameState, recognition]);

  // Save data and redirect to result screen when finished
  useEffect(() => {
    if (gameState === 'finished') {
      playDataRef.current.endTime = Date.now();
      localStorage.setItem('gesture_catcher_play_data', JSON.stringify(playDataRef.current));
      setTimeout(() => {
        router.push('/player/result');
      }, 2000);
    }
  }, [gameState, router]);

  const getTotalTime = () => {
    if (gameState === 'countdown') {
      return gameInfo?.countdown_duration || 3;
    }
    return gameInfo?.game_duration || 120;
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <GradientBackground animated>
      <GeometricShapes count={25} />

      <div className="min-h-screen flex flex-col px-8 pb-8">
        {/* Header */}
        <header className="pt-6 mb-6">
          <div className="relative flex items-start justify-between gap-4">
            {/* Left: Connection + Test Mode + Status */}
            <div className="flex flex-col gap-2">
              {testMode && (
                <div className="flex items-center gap-2 bg-yellow-100 rounded-full px-3 py-1 shadow-md border-2 border-yellow-200">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                  <span className="text-xs font-bold text-yellow-800">TEST</span>
                </div>
              )}
              <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 shadow-md border-2 border-white/50">
                <div
                  className={`w-3 h-3 rounded-full ${
                    isConnected ? 'bg-green-400 animate-pulse' : 'bg-red-400'
                  }`}
                />
                <span className="text-sm font-bold text-gray-700">
                  {isConnected ? (testMode ? 'Test' : 'ROS') : 'Offline'}
                </span>
              </div>
              {/* Status Badge */}
              <StatusBadge state={gameState} />
            </div>

            {/* Center: Timer during gesture display (Absolute positioned) */}
            <div className="absolute left-1/2 -translate-x-1/2 top-0 z-50">
              {recognition &&
               recognition.gesture !== 'none' &&
               (gameState === 'running' || gameState === 'paused') && (
                <div className="bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl px-8 py-4 border-4 border-white/70">
                  <p className="text-5xl font-black text-gray-800">
                    {formatTime(remainingTime)}
                  </p>
                </div>
              )}
            </div>

            {/* Right: Logo */}
            <div className="text-right">
              <h1 className="text-3xl font-black text-white drop-shadow-lg tracking-wide">
                GESTURE CATCHER
              </h1>
              <p className="text-sm text-gray-700 font-medium">体で操るUFOキャッチャー</p>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 flex items-center justify-center">
          {/* Large Timer with Content Inside */}
          <CircularTimer
            remainingTime={remainingTime}
            totalTime={getTotalTime()}
            size={700}
            strokeWidth={28}
          >
            <div className="flex flex-col items-center justify-center gap-8 px-8">
              {gameState === 'countdown' ? (
                /* Countdown Message */
                <>
                  <div className="text-4xl font-bold text-gray-700 text-center mb-4">
                    ゲーム開始まで...
                  </div>
                  <div className="text-9xl font-black text-gray-800">
                    {formatTime(remainingTime)}
                  </div>
                </>
              ) : (
                /* Gameplay Content - Just Timer */
                <div className="text-9xl font-black text-gray-800">
                  {formatTime(remainingTime)}
                </div>
              )}
            </div>
          </CircularTimer>
        </main>

        {/* Gesture Stamp Overlay */}
        <GestureStamp recognition={recognition} gameState={gameState} />
      </div>
    </GradientBackground>
  );
}

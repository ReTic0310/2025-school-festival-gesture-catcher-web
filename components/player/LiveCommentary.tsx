'use client';

/**
 * LiveCommentary Component
 *
 * Real-time commentary messages during gameplay
 */

import { useEffect, useState } from 'react';
import type { RecognitionResult, GameState } from '@/types/ros';

interface LiveCommentaryProps {
  recognition: RecognitionResult | null;
  gameState: GameState;
  remainingTime: number;
}

export function LiveCommentary({
  recognition,
  gameState,
  remainingTime,
}: LiveCommentaryProps) {
  const [message, setMessage] = useState('ゲームを開始してください！');
  const [showMessage, setShowMessage] = useState(true);

  useEffect(() => {
    let newMessage = '';

    if (gameState === 'idle') {
      newMessage = 'ゲームを開始してください！';
    } else if (gameState === 'countdown') {
      newMessage = '準備はいいですか？ゲームが始まります！';
    } else if (gameState === 'running') {
      if (remainingTime <= 10) {
        newMessage = 'ラストスパート！残り10秒！';
      } else if (recognition) {
        const gestureMessages: Record<string, string> = {
          forward: '前進を検知！アームが前に動きます！',
          backward: '後退を検知！アームが後ろに動きます！',
          left: '左を検知！アームが左に動きます！',
          right: '右を検知！アームが右に動きます！',
          up: '上を検知！アームが上昇します！',
          down: '下を検知！アームが下降します！',
          grab: '掴むを検知！アームが閉じます！',
          release: '離すを検知！アームが開きます！',
          none: 'ポーズを待っています...',
        };
        newMessage = gestureMessages[recognition.gesture] || `${recognition.gesture} を検知！`;
      } else {
        newMessage = '体を動かしてロボットアームを操作しよう！';
      }
    } else if (gameState === 'paused') {
      newMessage = 'ゲームを一時停止中です';
    } else if (gameState === 'finished') {
      newMessage = 'ゲーム終了！お疲れさまでした！';
    }

    if (newMessage !== message) {
      setShowMessage(false);
      setTimeout(() => {
        setMessage(newMessage);
        setShowMessage(true);
      }, 150);
    }
  }, [recognition, gameState, remainingTime, message]);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div
        className={`bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl px-8 py-6 border-4 border-blue-200 transition-all duration-300 ${
          showMessage ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="text-5xl animate-bounce-gentle">📢</div>
          <p className="text-3xl font-bold text-gray-800 flex-1">{message}</p>
        </div>

        {recognition && gameState === 'running' && (
          <div className="mt-4 flex items-center gap-3 text-xl text-gray-600">
            <span className="font-semibold">認識率:</span>
            <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-400 to-purple-400 transition-all duration-500"
                style={{ width: `${recognition.confidence}%` }}
              />
            </div>
            <span className="font-bold text-purple-600">{recognition.confidence.toFixed(1)}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

'use client';

/**
 * Admin Control Panel
 *
 * Simplified control interface for game management
 */

import { useGameState } from '@/hooks/useGameState';
import { useState, useEffect } from 'react';
import { GradientBackground } from '@/components/decorations/GradientBackground';
import { GeometricShapes } from '@/components/decorations/GeometricShapes';
import { VideoStream } from '@/components/VideoStream';

export default function AdminPanel() {
  // Check for test mode
  const [testMode, setTestMode] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setTestMode(params.get('test') === 'true');
  }, []);

  const {
    gameState,
    remainingTime,
    gameInfo,
    recognition,
    armControlStatus,
    isConnected,
    startGame,
    pauseGame,
    resumeGame,
    stopGame,
    setCountdown,
    setDuration,
    adjustTime,
    resetArmPosition,
    startArmDemo,
    startArmControllers,
    stopArmDemo,
    stopArmControllers,
    restartArmAll,
  } = useGameState(testMode);

  const [countdownInput, setCountdownInput] = useState(5);
  const [durationInput, setDurationInput] = useState(180);
  const [logs, setLogs] = useState<string[]>([]);

  // Get video server settings from environment
  const videoHost = process.env.NEXT_PUBLIC_VIDEO_HOST || 'localhost';
  const videoPort = Number(process.env.NEXT_PUBLIC_VIDEO_PORT) || 8080;

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString('ja-JP');
    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev].slice(0, 50));
  };

  // Toggle START/STOP
  const handleToggleStartStop = async () => {
    if (gameState === 'idle') {
      await startGame();
      addLog('ゲームを開始しました');
    } else {
      await stopGame();
      addLog('ゲームを停止しました');
    }
  };

  // Toggle PAUSE/RESUME
  const handleTogglePauseResume = async () => {
    if (gameState === 'running') {
      await pauseGame();
      addLog('ゲームを一時停止しました');
    } else if (gameState === 'paused') {
      await resumeGame();
      addLog('ゲームを再開しました');
    }
  };

  // Time adjustment handlers
  const handleAdjustTime = (seconds: number) => {
    adjustTime(seconds);
    addLog(`残り時間を${seconds > 0 ? '+' : ''}${seconds}秒調整`);
  };

  // Auto-save countdown on change
  const handleCountdownChange = (value: number) => {
    setCountdownInput(value);
    setCountdown(value);
    addLog(`カウントダウンを${value}秒に設定`);
  };

  // Auto-save duration on change
  const handleDurationChange = (value: number) => {
    setDurationInput(value);
    setDuration(value);
    addLog(`ゲーム時間を${value}秒に設定`);
  };

  const handleResetArm = () => {
    if (window.confirm('ロボットアームを初期位置に戻しますか？')) {
      resetArmPosition();
      addLog('ロボットアームを初期位置に設定しました');
    }
  };

  const handleStartArmDemo = async () => {
    await startArmDemo();
    addLog('Demo(ハードウェア+MoveIt2)を起動中...');
  };

  const handleStartArmControllers = async () => {
    await startArmControllers();
    addLog('AI制御ノード(ai_arm_control + gripper_control)を起動中...');
  };

  const handleStopArmDemo = async () => {
    if (window.confirm('Demoを停止しますか？\nAI制御ノードも一緒に停止することをお勧めします。')) {
      await stopArmDemo();
      addLog('Demoを停止しました');
    }
  };

  const handleStopArmControllers = async () => {
    await stopArmControllers();
    addLog('AI制御ノードを停止しました');
  };

  const handleRestartArmAll = async () => {
    if (window.confirm('全てのロボットアームノードを再起動しますか？\nこの処理には約15秒かかります。')) {
      await restartArmAll();
      addLog('全ノードを再起動中...(約15秒)');
    }
  };

  const isIdle = gameState === 'idle';
  const isRunning = gameState === 'running';
  const isPaused = gameState === 'paused';

  return (
    <GradientBackground animated>
      <GeometricShapes count={20} />

      <div className="min-h-screen p-4 md:p-8">
        {/* Compact Header Bar */}
        <header className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg px-6 py-4 mb-6 border-2 border-white/50">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-gray-800">ADMIN PANEL</h1>

            <div className="flex items-center gap-3">
              {/* Test Mode */}
              {testMode && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 border-2 border-yellow-200">
                  <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse" />
                  TEST
                </div>
              )}

              {/* Connection Status */}
              <div
                className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium border-2 ${
                  isConnected
                    ? 'bg-green-100 text-green-800 border-green-200'
                    : 'bg-red-100 text-red-800 border-red-200'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                  }`}
                />
                {isConnected ? (testMode ? 'Test' : 'ROS') : 'Offline'}
              </div>

              {/* Game State */}
              <div className="px-4 py-1 rounded-full text-sm font-bold bg-gray-100 text-gray-800 border-2 border-gray-300 uppercase">
                {gameState}
              </div>

              {/* Time Display */}
              <div className="px-4 py-1 rounded-full text-lg font-bold bg-gray-100 text-gray-800 border-2 border-gray-300">
                {Math.floor(remainingTime / 60)}:{(remainingTime % 60).toString().padStart(2, '0')}
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            {/* Game Control */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🎮 Game Control</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleToggleStartStop}
                  disabled={!isConnected}
                  className={`px-6 py-4 text-lg font-bold text-white rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                    isIdle
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-rose-700 hover:bg-rose-800'
                  }`}
                >
                  {isIdle ? 'START' : 'STOP'}
                </button>

                <button
                  onClick={handleTogglePauseResume}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className={`px-6 py-4 text-lg font-bold text-white rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                    isPaused
                      ? 'bg-sky-600 hover:bg-sky-700'
                      : 'bg-amber-600 hover:bg-amber-700'
                  }`}
                >
                  {isPaused ? 'RESUME' : 'PAUSE'}
                </button>
              </div>
            </div>

            {/* Time Adjust */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">⏱ Time Adjust</h2>
              <div className="grid grid-cols-4 gap-2">
                {/* Negative adjustments */}
                <button
                  onClick={() => handleAdjustTime(-60)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  -1分
                </button>
                <button
                  onClick={() => handleAdjustTime(-30)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  -30秒
                </button>
                <button
                  onClick={() => handleAdjustTime(-10)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  -10秒
                </button>
                <button
                  onClick={() => handleAdjustTime(-5)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-red-700 hover:bg-red-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  -5秒
                </button>

                {/* Positive adjustments */}
                <button
                  onClick={() => handleAdjustTime(5)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  +5秒
                </button>
                <button
                  onClick={() => handleAdjustTime(10)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  +10秒
                </button>
                <button
                  onClick={() => handleAdjustTime(30)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  +30秒
                </button>
                <button
                  onClick={() => handleAdjustTime(60)}
                  disabled={!(isRunning || isPaused) || !isConnected}
                  className="px-3 py-3 text-sm font-bold text-white bg-blue-700 hover:bg-blue-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  +1分
                </button>
              </div>
            </div>

            {/* Settings */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">⚙️ Settings</h2>
              <div className="space-y-4">
                {/* Countdown Setting */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Countdown (1-60秒)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={countdownInput}
                    onChange={(e) => handleCountdownChange(Number(e.target.value))}
                    disabled={!isIdle}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-500 disabled:bg-gray-100"
                  />
                </div>

                {/* Duration Setting */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duration (10-600秒)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="600"
                    value={durationInput}
                    onChange={(e) => handleDurationChange(Number(e.target.value))}
                    disabled={!isIdle}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-500 disabled:bg-gray-100"
                  />
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🔗 Quick Links</h2>
              <div className="space-y-2">
                <a
                  href="/player/opening"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-6 py-3 text-center font-bold text-white bg-gray-700 hover:bg-gray-800 rounded-xl shadow-md transition-all"
                >
                  Opening Screen
                </a>
                <a
                  href="/player/play"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block w-full px-6 py-3 text-center font-bold text-white bg-gray-700 hover:bg-gray-800 rounded-xl shadow-md transition-all"
                >
                  Play Screen
                </a>
              </div>
            </div>
          </div>

          {/* Right Column - Camera & Info */}
          <div className="space-y-6">
            {/* Camera Feed */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📹 Camera Feed</h2>
              <VideoStream host={videoHost} port={videoPort} />
            </div>

            {/* Robot Control */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🤖 Robot Control</h2>

              {/* Node Status */}
              <div className="mb-4 p-4 bg-gray-50 rounded-xl">
                <h3 className="text-sm font-medium text-gray-700 mb-2">ノード起動状態</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Demo:</span>
                    <span className={`font-bold ${armControlStatus.demo_running ? 'text-green-600' : 'text-red-600'}`}>
                      {armControlStatus.demo_running ? '●起動中' : '●停止中'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">AI Arm:</span>
                    <span className={`font-bold ${armControlStatus.ai_arm_running ? 'text-green-600' : 'text-red-600'}`}>
                      {armControlStatus.ai_arm_running ? '●起動中' : '●停止中'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Gripper:</span>
                    <span className={`font-bold ${armControlStatus.gripper_running ? 'text-green-600' : 'text-red-600'}`}>
                      {armControlStatus.gripper_running ? '●起動中' : '●停止中'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Control Buttons - Toggle Layout */}
              <div className="space-y-3">
                {/* Demo Control */}
                <div>
                  <button
                    onClick={armControlStatus.demo_running ? handleStopArmDemo : handleStartArmDemo}
                    disabled={!isConnected}
                    className={`w-full px-4 py-3 text-base font-bold text-white rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                      armControlStatus.demo_running
                        ? 'bg-rose-700 hover:bg-rose-800'
                        : 'bg-teal-700 hover:bg-teal-800'
                    }`}
                  >
                    {armControlStatus.demo_running ? '⏹ STOP DEMO' : '▶ START DEMO'}
                  </button>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    ハードウェア制御 + MoveIt2
                  </p>
                </div>

                {/* AI Control */}
                <div>
                  <button
                    onClick={armControlStatus.ai_arm_running ? handleStopArmControllers : handleStartArmControllers}
                    disabled={(!armControlStatus.demo_running && !armControlStatus.ai_arm_running) || !isConnected}
                    className={`w-full px-4 py-3 text-base font-bold text-white rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all ${
                      armControlStatus.ai_arm_running
                        ? 'bg-orange-700 hover:bg-orange-800'
                        : 'bg-emerald-700 hover:bg-emerald-800'
                    }`}
                  >
                    {armControlStatus.ai_arm_running ? '⏹ STOP AI' : '▶ START AI'}
                  </button>
                  <p className="text-xs text-gray-600 text-center mt-1">
                    AI制御ノード (ai_arm + gripper)
                  </p>
                </div>

                {/* Restart & Reset */}
                <div className="pt-3 border-t border-gray-200 space-y-2">
                  <button
                    onClick={handleRestartArmAll}
                    disabled={!isConnected}
                    className="w-full px-4 py-3 text-base font-bold text-white bg-indigo-700 hover:bg-indigo-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    🔄 RESTART ALL
                  </button>
                  <button
                    onClick={handleResetArm}
                    disabled={!isIdle || !isConnected}
                    className="w-full px-4 py-3 text-base font-bold text-white bg-violet-700 hover:bg-violet-800 rounded-lg shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    🤖 RESET ARM
                  </button>
                  <p className="text-xs text-gray-600 text-center">
                    全ノード再起動（約15秒） / 初期位置に戻す
                  </p>
                </div>
              </div>
            </div>

            {/* Recognition Result */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">🎯 Recognition</h2>
              {recognition ? (
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">Gesture</p>
                    <p className="text-3xl font-bold text-gray-800">
                      {recognition.gesture.toUpperCase()}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Confidence</p>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div
                          className="h-full bg-gray-600 transition-all duration-500"
                          style={{ width: `${recognition.confidence}%` }}
                        />
                      </div>
                      <span className="text-lg font-bold text-gray-800">
                        {recognition.confidence.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No data</p>
              )}
            </div>

            {/* Activity Log */}
            <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
              <h2 className="text-xl font-bold text-gray-800 mb-4">📝 Activity Log</h2>
              <div className="bg-gray-50 rounded-xl p-4 h-80 overflow-y-auto">
                {logs.length > 0 ? (
                  <div className="space-y-1 font-mono text-xs text-gray-700">
                    {logs.map((log, index) => (
                      <div
                        key={index}
                        className="hover:bg-gray-100 px-2 py-1 rounded"
                      >
                        {log}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-center mt-8">No logs yet</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </GradientBackground>
  );
}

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

  const [countdownInput, setCountdownInput] = useState(3);
  const [durationInput, setDurationInput] = useState(120);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString('ja-JP');
    setLogs((prev) => [`[${timestamp}] ${message}`, ...prev].slice(0, 50));
  };

  const handleStart = async () => {
    await startGame();
    addLog('ゲームを開始しました');
  };

  const handlePause = async () => {
    await pauseGame();
    addLog('ゲームを一時停止しました');
  };

  const handleResume = async () => {
    await resumeGame();
    addLog('ゲームを再開しました');
  };

  const handleStop = async () => {
    await stopGame();
    addLog('ゲームを停止しました');
  };

  const handleSetCountdown = () => {
    setCountdown(countdownInput);
    addLog(`カウントダウンを${countdownInput}秒に設定`);
  };

  const handleSetDuration = () => {
    setDuration(durationInput);
    addLog(`ゲーム時間を${durationInput}秒に設定`);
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
      {/* Header */}
      <header className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 mb-6 border-2 border-white/50">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">
              ADMIN PANEL
            </h1>
            <p className="text-gray-600 mt-1">ゲームコントロール</p>
          </div>

          <div className="flex gap-3">
            {/* Test Mode Indicator */}
            {testMode && (
              <div className="flex items-center gap-2 px-4 py-2 rounded-full font-medium bg-yellow-100 text-yellow-800 border-2 border-yellow-200">
                <div className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse" />
                TEST MODE
              </div>
            )}

            {/* Connection Status */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium border-2 ${
                isConnected
                  ? 'bg-green-100 text-green-800 border-green-200'
                  : 'bg-red-100 text-red-800 border-red-200'
              }`}
            >
              <div
                className={`w-3 h-3 rounded-full ${
                  isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}
              />
              {isConnected ? (testMode ? 'Test' : 'ROS') : 'Offline'}
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column - Controls */}
        <div className="space-y-6">
          {/* Game Status */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Status</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">State:</span>
                <span className="text-xl font-bold text-gray-800 uppercase">
                  {gameState}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Time:</span>
                <span className="text-3xl font-bold text-gray-800">
                  {Math.floor(remainingTime / 60)}:{(remainingTime % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>

          {/* Robot Control */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Robot Control</h2>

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

            {/* Start Buttons */}
            <div className="space-y-3 mb-4">
              <button
                onClick={handleStartArmDemo}
                disabled={armControlStatus.demo_running || !isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ▶ START DEMO
              </button>
              <p className="text-xs text-gray-600 text-center -mt-2">
                ハードウェア制御 + MoveIt2を起動
              </p>

              <button
                onClick={handleStartArmControllers}
                disabled={!armControlStatus.demo_running || armControlStatus.ai_arm_running || !isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-green-500 hover:bg-green-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ▶ START AI CONTROL
              </button>
              <p className="text-xs text-gray-600 text-center -mt-2">
                AI制御ノード(ai_arm + gripper)を起動
              </p>
            </div>

            {/* Stop Buttons */}
            <div className="space-y-3 mb-4 pt-4 border-t border-gray-200">
              <button
                onClick={handleStopArmControllers}
                disabled={!armControlStatus.ai_arm_running || !isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-orange-500 hover:bg-orange-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ⏹ STOP AI CONTROL
              </button>

              <button
                onClick={handleStopArmDemo}
                disabled={!armControlStatus.demo_running || !isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                ⏹ STOP DEMO
              </button>
            </div>

            {/* Restart Button */}
            <div className="pt-4 border-t border-gray-200 mb-4">
              <button
                onClick={handleRestartArmAll}
                disabled={!isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-indigo-500 hover:bg-indigo-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                🔄 RESTART ALL
              </button>
              <p className="text-xs text-gray-600 text-center mt-2">
                全ノードを再起動（約15秒）
              </p>
            </div>

            {/* Reset Arm Button */}
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={handleResetArm}
                disabled={!isIdle || !isConnected}
                className="w-full px-6 py-3 text-base font-bold text-white bg-purple-500 hover:bg-purple-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                🤖 RESET ARM
              </button>
              <p className="text-xs text-gray-600 text-center mt-2">
                ロボットアームを初期位置（垂直）に戻す
              </p>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Controls</h2>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleStart}
                disabled={!isIdle || !isConnected}
                className="px-6 py-4 text-lg font-bold text-white bg-green-500 hover:bg-green-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                START
              </button>

              <button
                onClick={handlePause}
                disabled={!isRunning || !isConnected}
                className="px-6 py-4 text-lg font-bold text-white bg-yellow-500 hover:bg-yellow-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                PAUSE
              </button>

              <button
                onClick={handleResume}
                disabled={!isPaused || !isConnected}
                className="px-6 py-4 text-lg font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                RESUME
              </button>

              <button
                onClick={handleStop}
                disabled={isIdle || !isConnected}
                className="px-6 py-4 text-lg font-bold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                STOP
              </button>
            </div>
          </div>

          {/* Time Adjustment */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Time Adjust</h2>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  adjustTime(-10);
                  addLog('残り時間を-10秒調整');
                }}
                disabled={!(isRunning || isPaused) || !isConnected}
                className="flex-1 px-6 py-4 text-lg font-bold text-white bg-gray-600 hover:bg-gray-700 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                -10s
              </button>

              <button
                onClick={() => {
                  adjustTime(10);
                  addLog('残り時間を+10秒調整');
                }}
                disabled={!(isRunning || isPaused) || !isConnected}
                className="flex-1 px-6 py-4 text-lg font-bold text-white bg-gray-600 hover:bg-gray-700 rounded-xl shadow-md disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                +10s
              </button>
            </div>
          </div>

          {/* Settings */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Settings</h2>
            <div className="space-y-4">
              {/* Countdown Setting */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Countdown (1-60s)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={countdownInput}
                    onChange={(e) => setCountdownInput(Number(e.target.value))}
                    disabled={!isIdle}
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-500 disabled:bg-gray-100"
                  />
                  <button
                    onClick={handleSetCountdown}
                    disabled={!isIdle}
                    className="px-6 py-2 font-bold text-white bg-gray-600 rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Set
                  </button>
                </div>
              </div>

              {/* Duration Setting */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Duration (10-600s)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    min="10"
                    max="600"
                    value={durationInput}
                    onChange={(e) => setDurationInput(Number(e.target.value))}
                    disabled={!isIdle}
                    className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-gray-500 disabled:bg-gray-100"
                  />
                  <button
                    onClick={handleSetDuration}
                    disabled={!isIdle}
                    className="px-6 py-2 font-bold text-white bg-gray-600 rounded-lg hover:bg-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Set
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column - Info & Logs */}
        <div className="space-y-6">
          {/* Recognition Result */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Recognition</h2>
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
            <h2 className="text-xl font-bold text-gray-800 mb-4">Activity Log</h2>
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

          {/* Quick Links */}
          <div className="bg-white/85 backdrop-blur-sm rounded-2xl shadow-lg p-6 border-2 border-white/50">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Links</h2>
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
      </div>
      </div>
    </GradientBackground>
  );
}

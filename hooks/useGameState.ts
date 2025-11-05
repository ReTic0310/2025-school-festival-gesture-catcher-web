'use client';

/**
 * useGameState Hook
 *
 * Custom hook for managing gesture catcher game state
 */

import { useEffect, useState, useCallback } from 'react';
import { useROS } from './useROS';
import type { GameState, GameInfo, RecognitionResult } from '@/types/ros';

// Helper functions for localStorage sync in test mode
const getTestState = (): GameState => {
  if (typeof window === 'undefined') return 'idle';
  return (localStorage.getItem('test_gameState') as GameState) || 'idle';
};

const setTestState = (state: GameState) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('test_gameState', state);
};

const getTestRemainingTime = (): number => {
  if (typeof window === 'undefined') return 120;
  return parseInt(localStorage.getItem('test_remainingTime') || '120');
};

const setTestRemainingTime = (time: number) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('test_remainingTime', time.toString());
};

export function useGameState(testMode: boolean = false) {
  const rosUrl = process.env.NEXT_PUBLIC_ROS_URL || 'ws://localhost:9090';
  const { status, callService, publishTopic, subscribeTopic } = useROS(rosUrl);
  const [gameState, setGameState] = useState<GameState>(testMode ? getTestState() : 'idle');
  const [remainingTime, setRemainingTime] = useState<number>(testMode ? getTestRemainingTime() : 0);
  const [gameInfo, setGameInfo] = useState<GameInfo | null>(
    testMode
      ? { state: 'idle', remaining: 120, total: 120, countdown_duration: 3, game_duration: 120 }
      : null
  );
  const [recognition, setRecognition] = useState<RecognitionResult | null>(
    testMode ? { gesture: 'none', confidence: 0 } : null
  );
  const [armControlStatus, setArmControlStatus] = useState<{
    demo_running: boolean;
    ai_arm_running: boolean;
    gripper_running: boolean;
  }>({
    demo_running: false,
    ai_arm_running: false,
    gripper_running: false,
  });

  // Sync state changes to localStorage in test mode
  useEffect(() => {
    if (!testMode) return;
    setTestState(gameState);
  }, [testMode, gameState]);

  useEffect(() => {
    if (!testMode) return;
    setTestRemainingTime(remainingTime);
  }, [testMode, remainingTime]);

  // Listen to localStorage changes from other tabs/windows
  useEffect(() => {
    if (!testMode) return;

    const handleStorageChange = () => {
      setGameState(getTestState());
      setRemainingTime(getTestRemainingTime());
    };

    window.addEventListener('storage', handleStorageChange);

    // Also poll for changes (for same-window updates)
    const interval = setInterval(handleStorageChange, 100);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      clearInterval(interval);
    };
  }, [testMode]);

  // Test mode: Simulate gesture changes
  useEffect(() => {
    if (!testMode) return;

    const gestures = ['none', 'forward', 'backward', 'left', 'right', 'up', 'down', 'grab', 'release'];
    let index = 0;

    const interval = setInterval(() => {
      index = (index + 1) % gestures.length;
      setRecognition({
        gesture: gestures[index],
        confidence: 70 + Math.random() * 30,
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [testMode]);

  // Test mode: Simulate countdown and game timer (only run in one instance)
  useEffect(() => {
    if (!testMode || gameState === 'idle' || gameState === 'stopped' || gameState === 'finished') return;

    // Use a leader election approach: only the admin panel runs the timer
    const isAdmin = window.location.pathname.includes('/admin');
    if (!isAdmin) return;

    const interval = setInterval(() => {
      const currentTime = getTestRemainingTime();
      const currentState = getTestState();

      if (currentTime <= 0) {
        if (currentState === 'countdown') {
          setTestState('running');
          setTestRemainingTime(gameInfo?.game_duration || 120);
          setGameState('running');
          setRemainingTime(gameInfo?.game_duration || 120);
        } else {
          setTestState('finished');
          setTestRemainingTime(0);
          setGameState('finished');
          setRemainingTime(0);
        }
      } else {
        setTestRemainingTime(currentTime - 1);
        setRemainingTime(currentTime - 1);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [testMode, gameState, gameInfo]);

  // Subscribe to game state topics
  useEffect(() => {
    if (!status.connected || testMode) return;

    // Subscribe to state
    const unsubState = subscribeTopic<{ data: string }>(
      '/gesture_catcher/state',
      'std_msgs/String',
      (message) => {
        setGameState(message.data as GameState);
      }
    );

    // Subscribe to remaining time
    const unsubTime = subscribeTopic<{ data: number }>(
      '/gesture_catcher/remaining_time',
      'std_msgs/Int32',
      (message) => {
        setRemainingTime(message.data);
      }
    );

    // Subscribe to game info
    const unsubInfo = subscribeTopic<{ data: string }>(
      '/gesture_catcher/game_info',
      'std_msgs/String',
      (message) => {
        try {
          const info = JSON.parse(message.data) as GameInfo;
          setGameInfo(info);
        } catch (e) {
          console.error('Failed to parse game info:', e);
        }
      }
    );

    // Subscribe to VideoMAE classification
    const unsubRecognition = subscribeTopic<{ data: string }>(
      '/videomae/classification',
      'std_msgs/String',
      (message) => {
        try {
          // Parse "gesture (XX.X%)" format
          const match = message.data.match(/^(.+?)\s*\((\d+\.?\d*)%\)$/);
          if (match) {
            setRecognition({
              gesture: match[1].trim(),
              confidence: parseFloat(match[2]),
            });
          }
        } catch (e) {
          console.error('Failed to parse recognition result:', e);
        }
      }
    );

    // Subscribe to arm control status
    const unsubArmStatus = subscribeTopic<{ data: string }>(
      '/arm_control/status',
      'std_msgs/String',
      (message) => {
        try {
          const status = JSON.parse(message.data);
          setArmControlStatus(status);
        } catch (e) {
          console.error('Failed to parse arm control status:', e);
        }
      }
    );

    return () => {
      unsubState();
      unsubTime();
      unsubInfo();
      unsubRecognition();
      unsubArmStatus();
    };
  }, [status.connected, subscribeTopic]);

  // Game control functions
  const startGame = useCallback(async () => {
    if (testMode) {
      setGameState('countdown');
      setRemainingTime(gameInfo?.countdown_duration || 3);
      return;
    }
    try {
      await callService('/gesture_catcher/start', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to start game:', error);
    }
  }, [callService, testMode, gameInfo]);

  const pauseGame = useCallback(async () => {
    if (testMode) {
      setGameState('paused');
      return;
    }
    try {
      await callService('/gesture_catcher/pause', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to pause game:', error);
    }
  }, [callService, testMode]);

  const resumeGame = useCallback(async () => {
    if (testMode) {
      setGameState('running');
      return;
    }
    try {
      await callService('/gesture_catcher/resume', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to resume game:', error);
    }
  }, [callService, testMode]);

  const stopGame = useCallback(async () => {
    if (testMode) {
      setGameState('stopped');
      setRemainingTime(0);
      return;
    }
    try {
      await callService('/gesture_catcher/stop', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to stop game:', error);
    }
  }, [callService, testMode]);

  const setCountdown = useCallback(
    (seconds: number) => {
      if (testMode) {
        setGameInfo((prev) => (prev ? { ...prev, countdown_duration: seconds } : null));
        return;
      }
      publishTopic('/gesture_catcher/set_countdown', 'std_msgs/Int32', {
        data: seconds,
      });
    },
    [publishTopic, testMode]
  );

  const setDuration = useCallback(
    (seconds: number) => {
      if (testMode) {
        setGameInfo((prev) => (prev ? { ...prev, game_duration: seconds, total: seconds } : null));
        return;
      }
      publishTopic('/gesture_catcher/set_duration', 'std_msgs/Int32', {
        data: seconds,
      });
    },
    [publishTopic, testMode]
  );

  const adjustTime = useCallback(
    (adjustment: number) => {
      if (testMode) {
        setRemainingTime((prev) => Math.max(0, prev + adjustment));
        return;
      }
      publishTopic('/gesture_catcher/adjust_time', 'std_msgs/Int32', {
        data: adjustment,
      });
    },
    [publishTopic, testMode]
  );

  const resetArmPosition = useCallback(() => {
    if (testMode) {
      console.log('Test mode: Robot arm reset to initial position');
      return;
    }

    // Create JointTrajectory message to reset arm to vertical position (all joints at 0.0)
    const trajectoryMessage = {
      header: {
        stamp: {
          sec: 0,
          nanosec: 0,
        },
        frame_id: '',
      },
      joint_names: [
        'crane_plus_joint1',
        'crane_plus_joint2',
        'crane_plus_joint3',
        'crane_plus_joint4',
      ],
      points: [
        {
          positions: [0.0, 0.0, 0.0, 0.0],
          velocities: [],
          accelerations: [],
          effort: [],
          time_from_start: {
            sec: 1,
            nanosec: 500000000, // 1.5 seconds
          },
        },
      ],
    };

    publishTopic(
      'crane_plus_arm_controller/joint_trajectory',
      'trajectory_msgs/JointTrajectory',
      trajectoryMessage
    );
  }, [publishTopic, testMode]);

  // Arm control functions
  const startArmDemo = useCallback(async () => {
    if (testMode) {
      console.log('Test mode: Starting arm demo');
      setArmControlStatus((prev) => ({ ...prev, demo_running: true }));
      return;
    }
    try {
      await callService('/arm_control/start_demo', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to start arm demo:', error);
    }
  }, [callService, testMode]);

  const startArmControllers = useCallback(async () => {
    if (testMode) {
      console.log('Test mode: Starting arm controllers');
      setArmControlStatus((prev) => ({ ...prev, ai_arm_running: true, gripper_running: true }));
      return;
    }
    try {
      await callService('/arm_control/start_controllers', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to start arm controllers:', error);
    }
  }, [callService, testMode]);

  const stopArmDemo = useCallback(async () => {
    if (testMode) {
      console.log('Test mode: Stopping arm demo');
      setArmControlStatus((prev) => ({ ...prev, demo_running: false }));
      return;
    }
    try {
      await callService('/arm_control/stop_demo', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to stop arm demo:', error);
    }
  }, [callService, testMode]);

  const stopArmControllers = useCallback(async () => {
    if (testMode) {
      console.log('Test mode: Stopping arm controllers');
      setArmControlStatus((prev) => ({ ...prev, ai_arm_running: false, gripper_running: false }));
      return;
    }
    try {
      await callService('/arm_control/stop_controllers', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to stop arm controllers:', error);
    }
  }, [callService, testMode]);

  const restartArmAll = useCallback(async () => {
    if (testMode) {
      console.log('Test mode: Restarting all arm nodes');
      setArmControlStatus({ demo_running: true, ai_arm_running: true, gripper_running: true });
      return;
    }
    try {
      await callService('/arm_control/restart_all', 'std_srvs/Trigger', {});
    } catch (error) {
      console.error('Failed to restart arm nodes:', error);
    }
  }, [callService, testMode]);

  return {
    gameState,
    remainingTime,
    gameInfo,
    recognition,
    armControlStatus,
    isConnected: testMode ? true : status.connected,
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
  };
}

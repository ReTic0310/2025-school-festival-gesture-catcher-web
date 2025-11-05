/**
 * ROS Types and Interfaces
 *
 * Type definitions for ROS messages and game state
 */

export type GameState =
  | 'idle'
  | 'countdown'
  | 'running'
  | 'paused'
  | 'stopped'
  | 'finished';

export interface GameInfo {
  state: GameState;
  remaining: number;
  total: number;
  countdown_duration: number;
  game_duration: number;
}

export interface ROSConnectionStatus {
  connected: boolean;
  error?: string;
}

export interface RecognitionResult {
  gesture: string;
  confidence: number;
}

export interface PlayData {
  gestures: RecognitionResult[];
  startTime: number;
  endTime: number;
}

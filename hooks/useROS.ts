'use client';

/**
 * useROS Hook
 *
 * Custom hook for managing ROS connection via rosbridge
 */

import { useEffect, useState, useRef, useCallback } from 'react';
import ROSLIB from 'roslib';
import type { ROSConnectionStatus } from '@/types/ros';

const DEFAULT_ROS_URL = 'ws://localhost:9090';

export function useROS(url: string = DEFAULT_ROS_URL) {
  const [status, setStatus] = useState<ROSConnectionStatus>({
    connected: false,
  });
  const rosRef = useRef<ROSLIB.Ros | null>(null);

  useEffect(() => {
    // Create ROS connection
    const ros = new ROSLIB.Ros({
      url,
    });

    ros.on('connection', () => {
      console.log('Connected to ROS');
      setStatus({ connected: true });
    });

    ros.on('error', (error) => {
      console.error('ROS connection error:', error);
      setStatus({ connected: false, error: error.toString() });
    });

    ros.on('close', () => {
      console.log('Disconnected from ROS');
      setStatus({ connected: false });
    });

    rosRef.current = ros;

    // Cleanup on unmount
    return () => {
      if (rosRef.current) {
        rosRef.current.close();
      }
    };
  }, [url]);

  const callService = useCallback(
    <T extends object, U extends object>(
      serviceName: string,
      serviceType: string,
      request: T
    ): Promise<U> => {
      return new Promise((resolve, reject) => {
        if (!rosRef.current || !status.connected) {
          reject(new Error('ROS not connected'));
          return;
        }

        const service = new ROSLIB.Service({
          ros: rosRef.current,
          name: serviceName,
          serviceType,
        });

        const serviceRequest = new ROSLIB.ServiceRequest(request);

        service.callService(
          serviceRequest,
          (result) => {
            resolve(result as U);
          },
          (error) => {
            reject(error);
          }
        );
      });
    },
    [status.connected]
  );

  const publishTopic = useCallback(
    <T extends object>(topicName: string, messageType: string, message: T): void => {
      if (!rosRef.current || !status.connected) {
        console.error('ROS not connected');
        return;
      }

      const topic = new ROSLIB.Topic({
        ros: rosRef.current,
        name: topicName,
        messageType,
      });

      const rosMessage = new ROSLIB.Message(message);
      topic.publish(rosMessage);
    },
    [status.connected]
  );

  const subscribeTopic = useCallback(
    <T extends object>(
      topicName: string,
      messageType: string,
      callback: (message: T) => void
    ): (() => void) => {
      if (!rosRef.current) {
        console.error('ROS not initialized');
        return () => {};
      }

      const topic = new ROSLIB.Topic({
        ros: rosRef.current,
        name: topicName,
        messageType,
      });

      topic.subscribe((message) => {
        callback(message as T);
      });

      // Return unsubscribe function
      return () => {
        topic.unsubscribe();
      };
    },
    []
  );

  return {
    status,
    ros: rosRef.current,
    callService,
    publishTopic,
    subscribeTopic,
  };
}

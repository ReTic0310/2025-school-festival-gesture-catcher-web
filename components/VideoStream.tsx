'use client';

/**
 * Video Stream Component
 *
 * Displays camera video stream from web_video_server
 */

interface VideoStreamProps {
  topic?: string;
  port?: number;
  host?: string;
}

export function VideoStream({
  topic = '/camera/image_raw',
  port = 8080,
  host = 'localhost',
}: VideoStreamProps) {
  const streamUrl = `http://${host}:${port}/stream?topic=${topic}`;

  return (
    <div className="space-y-4 p-6 rounded-lg bg-white dark:bg-gray-900 shadow-lg">
      <h2 className="text-lg font-semibold">Camera Feed</h2>
      <div className="relative aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
        <img
          src={streamUrl}
          alt="Camera Stream"
          className="w-full h-full object-contain"
          onError={(e) => {
            // Display placeholder on error
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center text-gray-400">
          <p>Waiting for video stream...</p>
        </div>
      </div>
      <p className="text-xs text-gray-500 text-center">
        Topic: {topic} | Port: {port}
      </p>
    </div>
  );
}

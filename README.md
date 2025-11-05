# Gesture Catcher Web Controller

Web-based controller for the Gesture Catcher gesture recognition game system.

Built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **rosbridge** for ROS2 communication.

## Features

- 🎮 **Game Control**: Start, Pause, Resume, Stop buttons
- ⏱️ **Time Management**: Countdown and duration configuration, ±10s adjustments during gameplay
- 📊 **Real-time Status**: Live game state and remaining time display
- 📹 **Video Stream**: Camera feed via web_video_server
- 🔌 **Connection Indicator**: Visual ROS connection status
- 🎨 **Modern UI**: Responsive design with Tailwind CSS

## Prerequisites

- **Node.js** 18+ and npm
- **ROS2 Jazzy** with the following packages:
  - `ros-jazzy-rosbridge-suite`
  - `ros-jazzy-web-video-server`
  - `gesture_catcher_controller` (custom package)

## Installation

### 1. Install Dependencies

```bash
cd ~/your-project-path/gesture-catcher-web
npm install
```

### 2. Start ROS2 Backend

In a separate terminal:

```bash
# Source ROS2 environment
source /your-ros2-ws/install/setup.bash

# Launch with web control and video streaming
ros2 launch gesture_catcher_controller game_system.launch.py \
    enable_web_control:=true \
    enable_video_stream:=true
```

This will start:
- `gesture_catcher_node` on ROS2
- `rosbridge_websocket` on port 9090
- `web_video_server` on port 8080

### 3. Start Development Server

```bash
cd ~/your-project-path/gesture-catcher-web
npm run dev
```

The web interface will be available at **http://localhost:3000**

## Usage

### Game Flow

1. **Idle State**: Configure countdown (default: 3s) and duration (default: 120s)
2. **Click "Start"**: Begin countdown
3. **Countdown**: 3 → 2 → 1 → 0
4. **Running**: Game active for configured duration
5. **Pause/Resume**: Control game flow during execution
6. **Adjust Time**: ±10 seconds while running or paused
7. **Stop**: Return to idle state
8. **Finished**: Auto-return to idle after completion

### Control Buttons

- **Start**: Begin game (only in idle state)
- **Pause**: Pause game timer (only while running)
- **Resume**: Resume from pause
- **Stop**: Immediately stop and return to idle
- **-10s / +10s**: Adjust remaining time (only while running/paused)

### Settings (Idle State Only)

- **Countdown**: 1-60 seconds (preparation time)
- **Duration**: 10-600 seconds (game time)

## Architecture

### Frontend Structure

```
gesture-catcher-web/
├── app/
│   └── page.tsx              # Main page
├── components/
│   ├── ConnectionIndicator.tsx
│   ├── GameStatus.tsx
│   ├── ControlPanel.tsx
│   └── VideoStream.tsx
├── hooks/
│   ├── useROS.ts             # ROS WebSocket connection
│   └── useGameState.ts       # Game state management
└── types/
    └── ros.ts                # TypeScript types
```

### ROS2 Integration

**Topics (Subscribe)**:
- `/gesture_catcher/state` (std_msgs/String)
- `/gesture_catcher/remaining_time` (std_msgs/Int32)
- `/gesture_catcher/game_info` (std_msgs/String - JSON)

**Services (Call)**:
- `/gesture_catcher/start` (std_srvs/Trigger)
- `/gesture_catcher/pause` (std_srvs/Trigger)
- `/gesture_catcher/resume` (std_srvs/Trigger)
- `/gesture_catcher/stop` (std_srvs/Trigger)

**Topics (Publish)**:
- `/gesture_catcher/set_countdown` (std_msgs/Int32)
- `/gesture_catcher/set_duration` (std_msgs/Int32)
- `/gesture_catcher/adjust_time` (std_msgs/Int32)

## Troubleshooting

### Connection Failed

- Ensure rosbridge is running: `ros2 node list | grep rosbridge`
- Check ROS_DOMAIN_ID matches: `echo $ROS_DOMAIN_ID`
- Verify firewall allows port 9090

### Video Stream Not Showing

- Ensure web_video_server is running: `ros2 node list | grep web_video`
- Check camera topic exists: `ros2 topic list | grep /camera/image`
- Verify port 8080 is accessible

### Services Not Responding

- Check gesture_catcher_node: `ros2 node list | grep gesture_catcher`
- List available services: `ros2 service list | grep gesture_catcher`
- Check node logs: `ros2 node info /gesture_catcher_node`

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

### Type Checking

```bash
npx tsc --noEmit
```

## Clean Removal

To completely remove this project:

```bash
rm -rf ~/your-project-path/gesture-catcher-web
```

This will restore your environment to its original state (no global pollution).

## Technologies

- **Next.js 14** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **roslib.js** (ROS WebSocket client)
- **ROS2 Jazzy**
- **rosbridge_suite**
- **web_video_server**

## License

MIT

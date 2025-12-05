# 🖥️ Web Controller

Control your PC's mouse and keyboard from any device on your network using a web browser.

## Features

- **Touchpad**: Move mouse by dragging, tap to click, two-finger tap for right-click
- **Mouse Controls**: Left, right, and middle click buttons + scroll area
- **Virtual Keyboard**: Full keyboard with modifier keys (Shift, Ctrl, Alt)
- **Media Controls**: Play/Pause, Next/Previous track, Volume controls
- **Quick Shortcuts**: Copy, Paste, Undo, Alt+Tab, and more

## Installation

### 1. Prerequisites

- Python 3.7 or higher
- macOS, Windows, or Linux

### 2. Install Dependencies

```bash
cd /Users/milespopiela/Documents/GitHub/Webcontrolelr
pip install -r requirements.txt
```

### 3. macOS Permissions (Important!)

On macOS, you need to grant accessibility permissions for the app to control mouse/keyboard:

1. Open **System Preferences** → **Security & Privacy** → **Privacy**
2. Click **Accessibility** in the left sidebar
3. Click the lock icon to make changes
4. Add **Terminal** (or your Python interpreter) to the list
5. Make sure it's checked/enabled

## Usage

### 1. Start the Server

```bash
python app.py
```

You'll see output like:
```
==================================================
🖥️  Web Controller Server
==================================================
📍 Local access:   http://localhost:5000
📍 Network access: http://192.168.1.100:5000
==================================================
Open the URL above on your phone or tablet to control this PC!
```

### 2. Connect from Your Phone/Tablet

1. Make sure your phone is on the **same WiFi network** as your PC
2. Open a web browser on your phone
3. Enter the **Network access** URL shown in the terminal (e.g., `http://192.168.1.100:5000`)
4. Start controlling your PC!

## Controls Guide

### Touchpad Tab
- **Drag** on the touchpad area to move the mouse
- **Tap** to left-click
- **Two-finger tap** for right-click
- Use the **scroll area** to scroll up/down
- Adjust **sensitivity** with the slider

### Keyboard Tab
- Type in the text box and press **Send** to type text
- Use the **virtual keyboard** for individual keys
- **Arrow keys** for navigation
- Modifier keys (Shift, Ctrl, Alt) toggle on/off

### Media Tab
- Control media playback
- Adjust volume

### Shortcuts Tab
- Quick access to common keyboard shortcuts
- Copy, Paste, Undo, Alt+Tab, Lock Screen, etc.

## Troubleshooting

### "Connection failed" or not working
- Make sure both devices are on the same network
- Check if your firewall is blocking port 5000
- Try disabling VPN if connected

### Mouse/keyboard not responding (macOS)
- Make sure you've granted accessibility permissions (see Installation step 3)
- Restart Terminal after granting permissions

### Mouse moves too fast/slow
- Adjust the sensitivity slider on the Touchpad tab

## Security Note

This server is designed for local network use only. Anyone on your network with the URL can control your computer. For safety:

- Only run on trusted networks
- Stop the server (Ctrl+C) when not in use
- Consider adding authentication for shared networks

## License

MIT License - Feel free to modify and use as you wish!

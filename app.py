from flask import Flask, render_template, request, jsonify
from flask_socketio import SocketIO, emit
import pyautogui

# Disable pyautogui fail-safe for smoother control (move mouse to corner to stop)
pyautogui.FAILSAFE = True
pyautogui.PAUSE = 0  # Remove delay between pyautogui calls

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-change-this'
socketio = SocketIO(app, cors_allowed_origins="*")

# Get screen size for boundary checking
SCREEN_WIDTH, SCREEN_HEIGHT = pyautogui.size()

@app.route('/')
def index():
    """Serve the main control interface"""
    return render_template('index.html')

@app.route('/api/screen-size', methods=['GET'])
def get_screen_size():
    """Get the host screen dimensions"""
    return jsonify({
        'width': SCREEN_WIDTH,
        'height': SCREEN_HEIGHT
    })

# ========== Socket.IO Events for Real-time Control ==========

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    emit('connected', {'screen_width': SCREEN_WIDTH, 'screen_height': SCREEN_HEIGHT})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

@socketio.on('mouse_move')
def handle_mouse_move(data):
    """Move mouse by relative amount (dx, dy)"""
    try:
        dx = data.get('dx', 0)
        dy = data.get('dy', 0)
        sensitivity = data.get('sensitivity', 1.5)
        
        # Apply sensitivity multiplier
        dx = int(dx * sensitivity)
        dy = int(dy * sensitivity)
        
        # Move mouse relative to current position
        pyautogui.moveRel(dx, dy, duration=0)
    except Exception as e:
        print(f"Mouse move error: {e}")

@socketio.on('mouse_move_absolute')
def handle_mouse_move_absolute(data):
    """Move mouse to absolute position"""
    try:
        x = data.get('x', 0)
        y = data.get('y', 0)
        pyautogui.moveTo(x, y, duration=0)
    except Exception as e:
        print(f"Mouse move absolute error: {e}")

@socketio.on('mouse_click')
def handle_mouse_click(data):
    """Handle mouse clicks"""
    try:
        button = data.get('button', 'left')  # left, right, middle
        clicks = data.get('clicks', 1)
        pyautogui.click(button=button, clicks=clicks)
    except Exception as e:
        print(f"Mouse click error: {e}")

@socketio.on('mouse_scroll')
def handle_mouse_scroll(data):
    """Handle mouse scroll"""
    try:
        dy = data.get('dy', 0)
        dx = data.get('dx', 0)
        
        # Vertical scroll
        if dy != 0:
            pyautogui.scroll(int(dy))
        
        # Horizontal scroll (if supported)
        if dx != 0:
            pyautogui.hscroll(int(dx))
    except Exception as e:
        print(f"Mouse scroll error: {e}")

@socketio.on('mouse_drag')
def handle_mouse_drag(data):
    """Handle mouse drag (move while holding button)"""
    try:
        dx = data.get('dx', 0)
        dy = data.get('dy', 0)
        button = data.get('button', 'left')
        
        current_x, current_y = pyautogui.position()
        new_x = current_x + dx
        new_y = current_y + dy
        
        pyautogui.drag(dx, dy, duration=0, button=button)
    except Exception as e:
        print(f"Mouse drag error: {e}")

@socketio.on('key_press')
def handle_key_press(data):
    """Handle keyboard key press"""
    try:
        key = data.get('key', '')
        if key:
            pyautogui.press(key)
    except Exception as e:
        print(f"Key press error: {e}")

@socketio.on('key_combination')
def handle_key_combination(data):
    """Handle keyboard key combinations (e.g., Ctrl+C)"""
    try:
        keys = data.get('keys', [])
        if keys:
            pyautogui.hotkey(*keys)
    except Exception as e:
        print(f"Key combination error: {e}")

@socketio.on('type_text')
def handle_type_text(data):
    """Type text string"""
    try:
        text = data.get('text', '')
        if text:
            pyautogui.typewrite(text, interval=0.02)
    except Exception as e:
        print(f"Type text error: {e}")

@socketio.on('sync_text')
def handle_sync_text(data):
    """Sync text field - select all and replace with new text"""
    try:
        text = data.get('text', '')
        # Select all existing text and replace with new text
        pyautogui.hotkey('ctrl', 'a')  # Select all (use 'command' for Mac if needed)
        if text:
            # Type the new text (replaces selection)
            pyautogui.typewrite(text, interval=0.01)
        else:
            # If empty, just delete the selection
            pyautogui.press('delete')
    except Exception as e:
        print(f"Sync text error: {e}")

@socketio.on('sync_text_mac')
def handle_sync_text_mac(data):
    """Sync text field for Mac - select all and replace with new text"""
    try:
        text = data.get('text', '')
        # Select all existing text and replace with new text
        pyautogui.hotkey('command', 'a')  # Mac version
        if text:
            pyautogui.typewrite(text, interval=0.01)
        else:
            pyautogui.press('delete')
    except Exception as e:
        print(f"Sync text mac error: {e}")

@socketio.on('key_down')
def handle_key_down(data):
    """Hold a key down"""
    try:
        key = data.get('key', '')
        if key:
            pyautogui.keyDown(key)
    except Exception as e:
        print(f"Key down error: {e}")

@socketio.on('key_up')
def handle_key_up(data):
    """Release a key"""
    try:
        key = data.get('key', '')
        if key:
            pyautogui.keyUp(key)
    except Exception as e:
        print(f"Key up error: {e}")

if __name__ == '__main__':
    import socket
    
    # Get local IP address for easy access from other devices
    hostname = socket.gethostname()
    try:
        local_ip = socket.gethostbyname(hostname)
    except:
        # Fallback: get IP from network interface
        import subprocess
        try:
            local_ip = subprocess.check_output(['ipconfig', 'getifaddr', 'en0']).decode().strip()
        except:
            local_ip = "your-ip"
    
    print("\n" + "="*50)
    print("🖥️  Web Controller Server")
    print("="*50)
    print(f"📍 Local access:   http://localhost:5000")
    print(f"📍 Network access: http://{local_ip}:5000")
    print("="*50)
    print("Open the URL above on your phone or tablet to control this PC!")
    print("Press Ctrl+C to stop the server")
    print("="*50 + "\n")
    
    # Run with SocketIO support (debug=False for PyInstaller compatibility)
    socketio.run(app, host='0.0.0.0', port=5000, debug=False, use_reloader=False)

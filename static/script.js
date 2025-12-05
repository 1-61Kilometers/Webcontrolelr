// ========== Socket.IO Connection ==========
const socket = io();

// Connection status elements
const connectionStatus = document.getElementById('connectionStatus');
const statusText = connectionStatus.querySelector('.status-text');

// Track screen dimensions
let screenWidth = 1920;
let screenHeight = 1080;

// Track modifier keys state
let modifierKeys = {
    shift: false,
    ctrl: false,
    alt: false
};

// ========== Socket.IO Events ==========
socket.on('connect', () => {
    connectionStatus.className = 'connection-status connected';
    statusText.textContent = 'Connected';
    console.log('Connected to server');
});

socket.on('disconnect', () => {
    connectionStatus.className = 'connection-status disconnected';
    statusText.textContent = 'Disconnected';
    console.log('Disconnected from server');
});

socket.on('connected', (data) => {
    screenWidth = data.screen_width;
    screenHeight = data.screen_height;
    console.log(`Screen size: ${screenWidth}x${screenHeight}`);
});

// ========== Tab Navigation ==========
const tabButtons = document.querySelectorAll('.tab-btn');
const tabPanels = document.querySelectorAll('.tab-panel');

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        
        // Update active states
        tabButtons.forEach(b => b.classList.remove('active'));
        tabPanels.forEach(p => p.classList.remove('active'));
        
        btn.classList.add('active');
        document.getElementById(tabId).classList.add('active');
    });
});

// ========== Touchpad Handling ==========
const touchpad = document.getElementById('touchpad');
const sensitivitySlider = document.getElementById('sensitivity');
const sensitivityValue = document.getElementById('sensitivityValue');

let lastTouchX = 0;
let lastTouchY = 0;
let isTouching = false;
let touchStartTime = 0;
let touchMoved = false;

// Sensitivity control
sensitivitySlider.addEventListener('input', (e) => {
    sensitivityValue.textContent = e.target.value;
});

// Mouse events for desktop testing
touchpad.addEventListener('mousedown', (e) => {
    e.preventDefault();
    isTouching = true;
    lastTouchX = e.clientX;
    lastTouchY = e.clientY;
    touchStartTime = Date.now();
    touchMoved = false;
});

document.addEventListener('mousemove', (e) => {
    if (!isTouching) return;
    
    const dx = e.clientX - lastTouchX;
    const dy = e.clientY - lastTouchY;
    
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        touchMoved = true;
        socket.emit('mouse_move', {
            dx: dx,
            dy: dy,
            sensitivity: parseFloat(sensitivitySlider.value)
        });
    }
    
    lastTouchX = e.clientX;
    lastTouchY = e.clientY;
});

document.addEventListener('mouseup', (e) => {
    if (!isTouching) return;
    
    // Tap to click (if touch was quick and didn't move much)
    const touchDuration = Date.now() - touchStartTime;
    if (touchDuration < 200 && !touchMoved) {
        socket.emit('mouse_click', { button: 'left', clicks: 1 });
    }
    
    isTouching = false;
});

// Touch events for mobile
touchpad.addEventListener('touchstart', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    isTouching = true;
    lastTouchX = touch.clientX;
    lastTouchY = touch.clientY;
    touchStartTime = Date.now();
    touchMoved = false;
}, { passive: false });

touchpad.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isTouching) return;
    
    const touch = e.touches[0];
    const dx = touch.clientX - lastTouchX;
    const dy = touch.clientY - lastTouchY;
    
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
        touchMoved = true;
        socket.emit('mouse_move', {
            dx: dx,
            dy: dy,
            sensitivity: parseFloat(sensitivitySlider.value)
        });
    }
    
    lastTouchX = touch.clientX;
    lastTouchY = touch.clientY;
}, { passive: false });

touchpad.addEventListener('touchend', (e) => {
    e.preventDefault();
    
    // Tap to click
    const touchDuration = Date.now() - touchStartTime;
    if (touchDuration < 200 && !touchMoved) {
        socket.emit('mouse_click', { button: 'left', clicks: 1 });
    }
    
    isTouching = false;
}, { passive: false });

// Two-finger tap for right click
let twoFingerTouchStart = 0;
touchpad.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
        twoFingerTouchStart = Date.now();
    }
}, { passive: true });

touchpad.addEventListener('touchend', (e) => {
    if (e.touches.length === 0 && e.changedTouches.length === 2) {
        const duration = Date.now() - twoFingerTouchStart;
        if (duration < 300) {
            socket.emit('mouse_click', { button: 'right', clicks: 1 });
        }
    }
}, { passive: true });

// ========== Mouse Buttons ==========
document.getElementById('leftClick').addEventListener('click', () => {
    socket.emit('mouse_click', { button: 'left', clicks: 1 });
});

document.getElementById('leftClick').addEventListener('dblclick', () => {
    socket.emit('mouse_click', { button: 'left', clicks: 2 });
});

document.getElementById('rightClick').addEventListener('click', () => {
    socket.emit('mouse_click', { button: 'right', clicks: 1 });
});

document.getElementById('middleClick').addEventListener('click', () => {
    socket.emit('mouse_click', { button: 'middle', clicks: 1 });
});

// ========== Scroll Area ==========
const scrollArea = document.getElementById('scrollArea');
let lastScrollY = 0;
let isScrolling = false;

scrollArea.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isScrolling = true;
    lastScrollY = e.touches[0].clientY;
}, { passive: false });

scrollArea.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isScrolling) return;
    
    const touch = e.touches[0];
    const dy = lastScrollY - touch.clientY;
    
    if (Math.abs(dy) > 5) {
        socket.emit('mouse_scroll', { dy: dy > 0 ? -3 : 3 });
        lastScrollY = touch.clientY;
    }
}, { passive: false });

scrollArea.addEventListener('touchend', () => {
    isScrolling = false;
});

// Mouse wheel on scroll area (for desktop testing)
scrollArea.addEventListener('wheel', (e) => {
    e.preventDefault();
    const dy = e.deltaY > 0 ? -3 : 3;
    socket.emit('mouse_scroll', { dy: dy });
});

// ========== Virtual Keyboard ==========
const virtualKeyboard = document.getElementById('virtualKeyboard');

virtualKeyboard.addEventListener('click', (e) => {
    if (!e.target.classList.contains('key')) return;
    
    const key = e.target.dataset.key;
    
    // Handle modifier keys
    if (key === 'shift' || key === 'ctrl' || key === 'alt') {
        modifierKeys[key] = !modifierKeys[key];
        e.target.classList.toggle('modifier-active');
        return;
    }
    
    // Build key combination if modifiers are active
    const activeModifiers = Object.entries(modifierKeys)
        .filter(([_, active]) => active)
        .map(([mod, _]) => mod);
    
    if (activeModifiers.length > 0) {
        socket.emit('key_combination', { keys: [...activeModifiers, key] });
        
        // Reset modifiers
        modifierKeys = { shift: false, ctrl: false, alt: false };
        document.querySelectorAll('.key.modifier-active').forEach(k => {
            k.classList.remove('modifier-active');
        });
    } else {
        socket.emit('key_press', { key: key });
    }
});

// ========== Arrow Keys ==========
document.querySelectorAll('.arrow-key').forEach(btn => {
    btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        socket.emit('key_press', { key: key });
    });
});

// ========== Special Keys ==========
document.querySelectorAll('.special-key').forEach(btn => {
    btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        socket.emit('key_press', { key: key });
    });
});

// ========== Text Input with Debounce (Mirror/Sync Mode) ==========
const textInput = document.getElementById('textInput');
const clearTextBtn = document.getElementById('clearText');
const typingIndicator = document.getElementById('typingIndicator');
const inputStatus = document.getElementById('inputStatus');

let typingTimeout = null;
let lastSentText = '';
const DEBOUNCE_DELAY = 500; // 0.5 seconds

// Detect if host is Mac (you can change this based on your setup)
const isMac = true; // Set to false if your PC is Windows/Linux

function syncText() {
    const text = textInput.value;
    
    // Only sync if text changed since last send
    if (text !== lastSentText) {
        // Clear any pending timeout
        if (typingTimeout) {
            clearTimeout(typingTimeout);
            typingTimeout = null;
        }
        
        // Send sync command - this will select all and replace on PC
        const syncEvent = isMac ? 'sync_text_mac' : 'sync_text';
        socket.emit(syncEvent, { text: text });
        
        // Update UI
        lastSentText = text;
        textInput.classList.remove('pending');
        textInput.classList.add('sent');
        typingIndicator.classList.remove('active');
        
        if (text) {
            inputStatus.textContent = `✓ Synced: "${text}"`;
        } else {
            inputStatus.textContent = `✓ Cleared on PC`;
        }
        inputStatus.classList.add('success');
        
        // Reset visual status after 2 seconds
        setTimeout(() => {
            textInput.classList.remove('sent');
        }, 2000);
    }
}

// Clear button - clears both phone and PC
clearTextBtn.addEventListener('click', () => {
    textInput.value = '';
    if (lastSentText !== '') {
        // Sync the empty state to PC
        const syncEvent = isMac ? 'sync_text_mac' : 'sync_text';
        socket.emit(syncEvent, { text: '' });
        lastSentText = '';
    }
    typingIndicator.classList.remove('active');
    textInput.classList.remove('pending', 'sent');
    inputStatus.textContent = 'Cleared';
    setTimeout(() => {
        inputStatus.textContent = '';
    }, 1000);
});

// Debounced auto-sync on typing
textInput.addEventListener('input', (e) => {
    const text = textInput.value;
    
    // Clear previous timeout
    if (typingTimeout) {
        clearTimeout(typingTimeout);
    }
    
    // Show typing indicator if text changed
    if (text !== lastSentText) {
        textInput.classList.add('pending');
        textInput.classList.remove('sent');
        typingIndicator.classList.add('active');
        inputStatus.textContent = `Typing... (syncs in 0.5s)`;
        inputStatus.classList.remove('success');
        
        // Set new timeout to sync after delay
        typingTimeout = setTimeout(() => {
            syncText();
        }, DEBOUNCE_DELAY);
    }
});

// Enter key syncs immediately
textInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        syncText();
    }
});

// ========== Media Controls ==========
document.getElementById('mediaPlayPause').addEventListener('click', () => {
    socket.emit('key_press', { key: 'playpause' });
});

document.getElementById('mediaPrev').addEventListener('click', () => {
    socket.emit('key_press', { key: 'prevtrack' });
});

document.getElementById('mediaNext').addEventListener('click', () => {
    socket.emit('key_press', { key: 'nexttrack' });
});

document.getElementById('volumeUp').addEventListener('click', () => {
    socket.emit('key_press', { key: 'volumeup' });
});

document.getElementById('volumeDown').addEventListener('click', () => {
    socket.emit('key_press', { key: 'volumedown' });
});

document.getElementById('volumeMute').addEventListener('click', () => {
    socket.emit('key_press', { key: 'volumemute' });
});

// ========== Shortcuts ==========
document.querySelectorAll('.shortcut-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const keysStr = btn.dataset.keys;
        const keys = keysStr.split(',');
        
        if (keys.length === 1) {
            socket.emit('key_press', { key: keys[0] });
        } else {
            socket.emit('key_combination', { keys: keys });
        }
    });
});

// ========== Prevent default touch behaviors ==========
document.addEventListener('touchmove', (e) => {
    if (e.target.closest('.touchpad') || e.target.closest('.scroll-area')) {
        e.preventDefault();
    }
}, { passive: false });

// Prevent double-tap zoom
let lastTap = 0;
document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTap < 300) {
        e.preventDefault();
    }
    lastTap = now;
}, { passive: false });

console.log('Web Controller initialized');

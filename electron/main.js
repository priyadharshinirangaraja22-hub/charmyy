const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow = null;

// Settings / Position storage path
const userDataPath = app.getPath('userData');
const configFilePath = path.join(userDataPath, 'charmy-config.json');

function loadConfig() {
  try {
    if (fs.existsSync(configFilePath)) {
      const data = fs.readFileSync(configFilePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Failed to load charmy config:', err);
  }
  return {
    windowX: null,
    windowY: null,
    alwaysOnTop: true,
    sizePreset: 'small',
    displayMode: 'compact',
    characterScale: 0.60,
    theme: 'pastel-pink',
  };
}

function saveConfig(updates) {
  try {
    const current = loadConfig();
    const merged = { ...current, ...updates };
    fs.writeFileSync(configFilePath, JSON.stringify(merged, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Failed to save charmy config:', err);
    return false;
  }
}

function createWindow() {
  const config = loadConfig();
  const primaryDisplay = screen.getPrimaryDisplay();
  const { width: screenWidth, height: screenHeight } = primaryDisplay.workAreaSize;

  // Window dimensions based on compact size presets:
  // small (default): ~110-140px character height (~3-4 cm on physical screen)
  const sizeMap = {
    small: { width: 175, height: 210 },
    medium: { width: 240, height: 280 },
    large: { width: 320, height: 370 },
  };
  const currentSize = sizeMap[config.sizePreset] || sizeMap.small;
  const windowWidth = currentSize.width;
  const windowHeight = currentSize.height;

  // Default position: bottom-right corner for compact, top-center for hanging
  let initialX = config.windowX;
  let initialY = config.windowY;

  if (initialX === null || initialY === null || isNaN(initialX) || isNaN(initialY)) {
    if (config.displayMode === 'hanging') {
      initialX = Math.round((screenWidth - windowWidth) / 2);
      initialY = 0;
    } else {
      initialX = screenWidth - windowWidth - 40;
      initialY = screenHeight - windowHeight - 40;
    }
  } else {
    // Validate that position is still within visible display bounds
    const isVisible = screen.getAllDisplays().some(display => {
      const b = display.bounds;
      return (
        initialX >= b.x - 100 &&
        initialX <= b.x + b.width - 50 &&
        initialY >= b.y - 100 &&
        initialY <= b.y + b.height - 50
      );
    });
    if (!isVisible) {
      initialX = screenWidth - windowWidth - 40;
      initialY = screenHeight - windowHeight - 40;
    }
  }

  mainWindow = new BrowserWindow({
    width: windowWidth,
    height: windowHeight,
    x: Math.round(initialX),
    y: Math.round(initialY),
    transparent: true,
    frame: false,
    hasShadow: false,
    resizable: true,
    alwaysOnTop: config.alwaysOnTop !== false,
    skipTaskbar: false,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: false, // Keep animations smooth when unfocused
    },
  });

  if (config.alwaysOnTop !== false) {
    mainWindow.setAlwaysOnTop(true, 'screen-saver');
  }

  // Forward renderer console logs to terminal for easy debugging
  mainWindow.webContents.on('console-message', (event, level, message, line, sourceId) => {
    if (level >= 2) {
      console.log(`[Renderer] ${message}`);
    }
  });

  // Save position on move
  let moveTimeout = null;
  mainWindow.on('move', () => {
    if (moveTimeout) clearTimeout(moveTimeout);
    moveTimeout = setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        const [x, y] = mainWindow.getPosition();
        saveConfig({ windowX: x, windowY: y });
      }
    }, 500);
  });

  // Determine URL to load: try dist/index.html first if built, or fallback to dev server
  const distPath = path.join(__dirname, '../dist/index.html');
  const isDev = process.env.NODE_ENV === 'development';

  if (!isDev && fs.existsSync(distPath)) {
    mainWindow.loadFile(distPath);
  } else {
    mainWindow.loadURL('http://localhost:5173');
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// IPC Handlers
ipcMain.on('window-move', (event, { deltaX, deltaY }) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const [currX, currY] = mainWindow.getPosition();
    mainWindow.setPosition(currX + Math.round(deltaX), currY + Math.round(deltaY));
  }
});

ipcMain.on('window-set-position', (event, { x, y }) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setPosition(Math.round(x), Math.round(y));
  }
});

ipcMain.on('window-set-size', (event, { width, height }) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setSize(Math.round(width), Math.round(height));
  }
});

ipcMain.on('window-snap-top', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const [x] = mainWindow.getPosition();
    mainWindow.setPosition(x, 0);
  }
});

ipcMain.handle('window-get-position', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const [x, y] = mainWindow.getPosition();
    return { x, y };
  }
  return { x: 0, y: 0 };
});

ipcMain.on('window-minimize', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.minimize();
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.close();
  }
});

ipcMain.handle('window-toggle-always-on-top', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const newState = !mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(newState);
    saveConfig({ alwaysOnTop: newState });
    return newState;
  }
  return false;
});

ipcMain.handle('window-get-always-on-top', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    return mainWindow.isAlwaysOnTop();
  }
  return true;
});

ipcMain.handle('settings-save', (event, newSettings) => {
  return saveConfig(newSettings);
});

ipcMain.handle('settings-load', () => {
  return loadConfig();
});

// App Lifecycle
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

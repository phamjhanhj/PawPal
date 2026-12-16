const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, screen } = require('electron');
const path = require('node:path');

const PET_SIZE = 88;
let petWindow;
let tray;
let paused = false;

function primaryBounds() {
  return screen.getPrimaryDisplay().bounds;
}

function clampPosition(x, y) {
  const bounds = primaryBounds();
  return {
    x: Math.max(bounds.x, Math.min(Math.round(x), bounds.x + bounds.width - PET_SIZE)),
    y: Math.max(bounds.y, Math.min(Math.round(y), bounds.y + bounds.height - PET_SIZE)),
  };
}

function createPet() {
  const bounds = primaryBounds();
  const position = clampPosition(bounds.x + 20, bounds.y + bounds.height - PET_SIZE - 8);
  petWindow = new BrowserWindow({
    ...position,
    width: PET_SIZE,
    height: PET_SIZE,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    focusable: false,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  petWindow.setAlwaysOnTop(true, 'screen-saver');
  petWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  petWindow.loadFile(path.join(__dirname, 'index.html'));
  petWindow.once('ready-to-show', () => petWindow.showInactive());
  petWindow.on('closed', () => { petWindow = null; });
}

function createTray() {
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><rect width="32" height="32" rx="9" fill="#ff8a3d"/><g fill="white"><ellipse cx="16" cy="20" rx="7" ry="5.5"/><ellipse cx="8.5" cy="12" rx="2.4" ry="3.2"/><ellipse cx="14" cy="9" rx="2.4" ry="3.2"/><ellipse cx="20" cy="9.5" rx="2.4" ry="3.2"/><ellipse cx="24" cy="13" rx="2.4" ry="3.2"/></g></svg>`;
  tray = new Tray(nativeImage.createFromDataURL(`data:image/svg+xml;base64,${Buffer.from(iconSvg).toString('base64')}`));
  tray.setToolTip('PawPal · Bông');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Tạm dừng / tiếp tục', click: () => { paused = !paused; petWindow?.webContents.send('pet:pause', paused); } },
    { label: 'Đưa Bông về góc dưới', click: () => { const b = primaryBounds(); petWindow?.setPosition(b.x + 20, b.y + b.height - PET_SIZE - 8); } },
    { type: 'separator' },
    { label: 'Thoát PawPal', click: () => app.quit() },
  ]));
  tray.on('click', () => {
    if (!petWindow) return;
    if (petWindow.isVisible()) petWindow.hide();
    else petWindow.showInactive();
  });
}

ipcMain.on('pet:move', (_event, x, y) => {
  if (!petWindow || !Number.isFinite(x) || !Number.isFinite(y)) return;
  const position = clampPosition(x, y);
  petWindow.setPosition(position.x, position.y, false);
});

ipcMain.on('pet:get-screen', (event) => {
  const b = primaryBounds();
  event.returnValue = { x: b.x, y: b.y, width: b.width, height: b.height, petSize: PET_SIZE };
});

app.whenReady().then(() => {
  app.setAppUserModelId('com.pawpal.desktop');
  createPet();
  createTray();
  screen.on('display-metrics-changed', () => {
    const b = primaryBounds();
    const p = clampPosition(b.x + 20, b.y + b.height - PET_SIZE - 8);
    petWindow?.setBounds({ ...p, width: PET_SIZE, height: PET_SIZE });
    petWindow?.webContents.send('pet:screen-changed', { ...b, petSize: PET_SIZE });
  });
});


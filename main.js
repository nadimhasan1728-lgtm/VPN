const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { spawn } = require('child_process');

let mainWindow;
let vpnProcess = null;
let isConnected = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420,
    height: 720,
    resizable: false,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.loadFile('index.html');
  mainWindow.setMenuBarVisibility(false);
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Mock connect (replace with real WireGuard / OpenVPN call)
ipcMain.handle('connect-vpn', async (event, server) => {
  if (isConnected) return { success: false, msg: 'Already connected' };

  // Real implementation example:
  // vpnProcess = spawn('wireguard.exe', ['/installtunnelservice', configPath]);
  
  isConnected = true;
  return {
    success: true,
    ip: generateFakeIP(server.country),
    server: server.name,
    country: server.country
  };
});

ipcMain.handle('disconnect-vpn', async () => {
  if (vpnProcess) {
    vpnProcess.kill();
    vpnProcess = null;
  }
  isConnected = false;
  return { success: true };
});

ipcMain.handle('get-status', () => {
  return { connected: isConnected };
});

ipcMain.on('minimize', () => mainWindow.minimize());
ipcMain.on('close', () => mainWindow.close());

function generateFakeIP(country) {
  // Demo only — real VPN gives real exit IP
  const ranges = {
    'United States': '104.28.',
    'United Kingdom': '185.220.',
    'Germany': '45.129.',
    'Japan': '103.86.',
    'Singapore': '103.28.'
  };
  const prefix = ranges[country] || '185.199.';
  return prefix + Math.floor(Math.random()*255) + '.' + Math.floor(Math.random()*255);
}

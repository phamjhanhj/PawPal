# PawPal Desktop

The desktop companion is a small transparent Electron window that stays above other windows, including fullscreen workspaces. It reuses PawPal's original cat sprite. VPet was used as an interaction and window-behavior reference; no VPet code or character assets are included.

## Run in development

From this folder:

```powershell
npm install
npm start
```

## Build a portable Windows app

```powershell
npm run dist
```

The portable app is written to `release/PawPal 0.1.0.exe`. It does not require .NET. Use the PawPal tray icon to hide/show or pause Bông. Drag the cat to move it, left-click to make it happy, and right-click to pause it.

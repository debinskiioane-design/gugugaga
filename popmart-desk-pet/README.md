# Nubble — Windows Desk Pet

A **Windows desktop pet** built with **Tauri 2** + Vite. Original vinyl/blind-box character (not affiliated with Pop Mart). Transparent, frameless, always-on-top window that sits over other apps.

## Features

- Transparent frameless window, always on top, no taskbar entry (`skipTaskbar`)
- System tray: Show / Hide / Quit
- Idle sway + blink
- Occasional hop / walk across the desktop (moves the native window)
- Tap: happy bounce + hearts, or sit squash
- Drag: moves the desk-pet window
- Sound optional, muted by default

## Run on Windows (preferred)

Prerequisites:

1. [Node.js 20+](https://nodejs.org/)
2. [Rust](https://rustup.rs/) (`rustup` default toolchain)
3. [Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/) (Desktop development with C++)
4. WebView2 (ships with modern Windows 10/11; installer bootstrapper is bundled for older hosts)

```powershell
cd popmart-desk-pet
npm install
npm run tauri:dev
```

### Production Windows build (on a Windows machine)

```powershell
cd popmart-desk-pet
npm install
npm run tauri:build
```

Outputs (typical):

- `src-tauri/target/release/nubble-desk-pet.exe` — runnable binary
- `src-tauri/target/release/bundle/nsis/*.exe` — NSIS installer
- `src-tauri/target/release/bundle/msi/*.msi` — MSI installer

Cross-compiling the Windows bundle from Linux is **not** supported by this project’s default scripts (MSVC + WebView2 tooling). Build on Windows for release artifacts.

## Browser-only UI preview (optional)

For iterating on the pet art without Tauri:

```bash
npm run dev
```

Opens a staged browser preview. Desktop transparency / always-on-top / tray require `npm run tauri:dev`.

## Linux / macOS note

`npm run tauri:dev` also works for local demos on Linux/macOS when system WebView deps are installed. The product target is **Windows**.

## Project layout

```
popmart-desk-pet/
  src/                 Vite frontend (pet UI)
  src-tauri/           Tauri shell (transparent window + tray)
  public/favicon.svg
```

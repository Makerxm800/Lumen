# Lumen Player

Lumen is an Electron desktop media player for local audio and video: a persistent library, a play queue, and polished playback controls in one interface. The current release is **v1.9.0** for Windows, macOS, and Linux.

![Lumen Player](../docs/images/player-audio.png)

## Install

Download a build from the [Lumen v1.9.0 release page](https://github.com/Makerxm800/Lumen/releases/tag/v1.9.0).

- **Windows x64:** `Lumen-Windows-x64.exe` installs per-user with shortcuts and an uninstaller; `Lumen-Windows-x64.zip` is portable. Both include the mpv runtime.
- **macOS:** use the `.dmg` for the usual install or the `.zip`; `arm64` for Apple silicon, `x64` for Intel. For formats Chromium cannot play, install mpv (`brew install mpv`).
- **Linux x64:** `Lumen-Linux-x64.AppImage` (make it executable and run) or `Lumen-Linux-x64.deb`. For extra formats, install mpv (`sudo apt install mpv`).

Lumen registers common media extensions, so "Open with Lumen" and double-clicking an associated file add it to the library and start playback.

## Use the player

1. Open **Library** and choose **Add files** or **Add folder** — drag files and folders anywhere onto the window, or press **Ctrl+V / ⌘V** to paste copied files, file paths, `file://` URLs, or an http(s) media/stream link — pasted media is added and starts playing.
2. Search, filter by audio/video, and sort by recently added, name, type, size, duration, or modified date. Pick a layout — Poster (default), Grid, List, or Compact — in the toolbar, right-click menu, or Settings.
3. Select an item to play it. The queue follows your library order; shuffle never repeats the current track, and Previous restarts the track before going back.
4. For video, use seek frame previews, zoom/pan, split-view comparison, picture in picture, fullscreen, and audio/subtitle track controls.
5. Open **Settings** for theme (Dark/Light/System), language (English/French), motion, playback toggles, and updates.

## Features

- **Library:** saved collection with size/duration/modified metadata, recursive folder scanning, search, audio/video filtering, eight sort orders, Poster/Grid/List/Compact layouts, recent media, `.m3u` playlist save/load, network-stream dialog, right-click context menus, reveal-in-folder, drag-and-drop, and Ctrl+V paste import (files, paths, stream links). Music items show a note icon and video items a film icon in the library, queue, and player.
- **Playback:** play/pause, previous/next, seeking, volume/mute with boost to 130%, stable volume, speed 0.25×–3×, shuffle, repeat (off/queue/one), ambient visuals driven by the real audio analyser, and keyboard shortcuts.
- **VLC-style tools:** resume where you left off (per file, toggle in Settings), A-B loop with visible range, frame snapshot to Pictures/Lumen, aspect ratio Auto/16:9/4:3/21:9/Fill, equalizer presets (Flat/Bass/Vocal/Treble/Night, inline playback), audio/subtitle delay steppers (mpv applies both directions; inline playback delays audio forward only), recent media, and playlist export/import.
- **Video tools:** seek-frame preview, zoom and pan (buttons, Ctrl+wheel, pinch), split comparison, picture in picture, fullscreen, and mpv audio/subtitle tracks.
- **Settings:** appearance with smaller theme cards, library layout, Interface & text size (Small/Normal/Large, live, persisted; Small is the compact default), motion with reduced-motion respect, playback toggles, resume/EQ/aspect/delays, language, updates (current version, Check for updates, automatic-updates toggle), and a Windows administrator restart option.
- **Updates:** checks the latest official GitHub release and downloads the exact installer for the platform/architecture with progress, validating the asset name and byte size before staging it. Windows runs the NSIS installer silently (`/S --force-run`) and relaunches; macOS swaps the app bundle and reopens; Linux AppImage replaces itself and relaunches, while a deb install stays manual via the release page. Install happens on **Install now & relaunch**, or on quit when automatic updates downloaded it.

## Keyboard shortcuts

Shortcuts work when focus is not in a text field or selector and Settings is closed.

| Shortcut | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right | Seek back or forward 10 seconds |
| Up / Down | Raise or lower volume |
| M | Mute or unmute |
| F | Toggle fullscreen |
| N / P | Next / previous item |
| Ctrl+O (Windows/Linux) / ⌘O (Mac) | Open media files |
| Ctrl+K (Windows/Linux) / ⌘K (Mac) | Search the library |
| Ctrl+V (Windows/Linux) / ⌘V (Mac) | Paste copied files, paths, or a stream link |
| Right-click | Context menu (library, queue, player, background, text fields) |

## Supported media and limitations

Chromium plays the formats it can decode inline (MP4/WebM/MP3/FLAC and friends). Everything else goes to mpv: bundled on Windows, system-installed on macOS/Linux — Lumen says so plainly when mpv is missing instead of failing silently. mpv-backed video may use its own window on macOS/Linux while controls stay in Lumen. DRM-protected, damaged, or unusual files are not guaranteed to work. macOS builds are not notarized yet, so Gatekeeper may ask you to confirm the first launch.

## Develop

Requirements: Node.js 24 LTS or later. Windows packaging also needs PowerShell and 7-Zip for the pinned mpv runtime.

```sh
npm ci
npm start        # run the app
npm test         # unit + renderer tests
npm run smoke    # end-to-end Electron smoke with generated media (xvfb-run on headless Linux)
npm run dist     # package for the current platform
```

On Windows, prepare the bundled mpv runtime before packaging:

```powershell
./prepare_runtime.ps1
```

The script downloads a pinned mpv build, verifies its SHA-256, proves `mpv.exe` runs, and stages it into `runtime/`; any failure stops the build instead of shipping without a playback engine.

GitHub Actions builds Windows (NSIS + zip), macOS (dmg + zip, x64 + arm64), and Linux (AppImage + deb) on every pull request, verifies the artifact contents, and publishes releases with hand-written notes.

## Project layout

- `electron/` — main process, sandboxed preload bridge, shared logic, IPC, persisted state, mpv integration, and updates.
- `renderer/` — player, library, and settings UI (`index.html`, `app.js`, `lumen.css`).
- `scripts/smoke-electron.js` — end-to-end smoke test and screenshot capture.
- `prepare_runtime.ps1` — pinned, checksum-verified Windows mpv runtime.
- `../docs/images/` — real screenshots of the running app.

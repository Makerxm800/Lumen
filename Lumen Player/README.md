# Lumen Player

Lumen is an Electron desktop media player for local audio and video. It brings a persistent library, playback controls, and a play queue into one interface. The current public release is **v1.7.0**.

## Install

Download a build from the [Lumen v1.7.0 release page](https://github.com/Makerxm800/Lumen/releases/tag/v1.7.0).

### Windows

- `Lumen-Windows-x64.exe` is the Windows x64 installer.
- `Lumen-Windows-x64.zip` is the portable Windows x64 build.

The Windows packages include the mpv runtime used for additional media formats.

### macOS

- Use `Lumen-macOS-arm64.dmg` or `.zip` on Apple silicon Macs.
- Use `Lumen-macOS-x64.dmg` or `.zip` on Intel Macs.

The DMG is the standard install package. For formats Chromium cannot play, install mpv separately; for example, with [Homebrew](https://brew.sh/) run `brew install mpv`. Some mpv-backed video plays in a separate window on macOS.

## Use the player

1. Open **Library** and choose **Add media** to select files, or **Add folder** to scan a folder and its subfolders.
2. Search, filter the library by audio or video, and select a sort order. Switch between grid and list layouts.
3. Select a library item to play it. Use the queue and playback controls to choose what plays next, seek, adjust speed or volume, and toggle shuffle or repeat.
4. For video, use available audio and subtitle track controls, frame preview while scrubbing supported inline video, zoom and pan, or compare with another browser-playable video.
5. Open **Settings** to change appearance, language, motion, playback options, or update preferences.

## Features

- **Library:** local media files and recursive folder scanning; saved collection and sort choice; search; audio/video filtering; grid and list views; remove library entries.
- **Playback:** play/pause, previous/next, seeking, volume and mute, playback speed, shuffle, repeat, available audio and subtitle tracks, and fullscreen.
- **Video tools:** seek-frame preview for supported inline video, zoom and pan, and split comparison with another browser-playable video.
- **Sound and visuals:** ambient visuals, volume boost up to 130%, and stable volume. These options are saved with the other playback preferences.
- **Settings:** Light, Dark, or System appearance; English or French interface; smooth animation control that respects the operating system’s reduced-motion preference; automatic update preference. Windows also offers an administrator restart option.
- **Updates:** check the official GitHub Releases for a newer version, download the platform-specific package in the background, then install it when quitting or using **Restart and install**. Automatic in-app installation is supported on Windows and macOS.

## Keyboard shortcuts

Shortcuts work when focus is not inside a text field or selector, and the Settings overlay is closed.

| Shortcut | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right | Seek back or forward 10 seconds |
| Up / Down | Raise or lower volume |
| M | Mute or unmute |
| F | Toggle fullscreen |
| N / P | Play the next / previous item |
| Ctrl+O (Windows) / ⌘O (Mac) | Open media files |
| Ctrl+K (Windows) / ⌘K (Mac) | Open the library search |

## Supported media and limitations

Lumen uses the built-in Chromium media player for formats the installed Chromium build can decode. Other formats use mpv. Codec availability varies with the operating system and the media file. DRM-protected, damaged, or unusual files are not guaranteed to work. On macOS, mpv-backed video may use its own playback window while playback controls stay in Lumen.

## Develop

### Requirements

- Node.js 22 or later.
- Windows: PowerShell and 7-Zip to prepare the bundled mpv runtime.
- macOS: Xcode Command Line Tools for packaging; mpv is needed to play formats not supported by Chromium.

### Run locally

```sh
npm ci
npm start
```

On Windows, prepare the mpv runtime before starting or packaging:

```powershell
./prepare_runtime.ps1
```

The script downloads the baseline Windows x64 mpv runtime and its notices into the generated `runtime/` directory. On macOS, install mpv if you want its additional playback formats; Lumen searches common Homebrew and MacPorts locations and then `PATH`.

To package for the current platform, run:

```sh
npm run dist
```

The project’s GitHub Actions workflow runs the app tests and builds the Windows x64 installer and ZIP plus Intel and Apple silicon macOS DMG and ZIP packages.

## Project layout

- `electron/` — main and preload processes, IPC, persisted settings, file scanning, mpv integration, and update handling.
- `renderer/` — player, library, settings UI, styling, and renderer-side playback logic.
- `resources/` — packaged resources used by the Electron application.
- `prepare_runtime.ps1` — prepares the Windows mpv runtime used for local development and packaging.
- `package.json` and `package-lock.json` — scripts, app metadata, dependencies, and electron-builder targets.
- `rust/`, `main.py`, `lumen.py` — earlier implementations retained in the repository.


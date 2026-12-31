# Lumen Player

Your music and videos, beautifully together. Lumen is a free desktop player for your local media — a searchable library, a play queue, and polished playback controls in one clean interface.

<p align="center"><img src="docs/images/hero.png" alt="Lumen Player" width="560" /></p>

## Download

Get **[Lumen v1.9.0](https://github.com/Makerxm800/Lumen/releases/tag/v1.9.0)** from GitHub Releases:

| Platform | Download |
| --- | --- |
| **Windows x64** | `Lumen-Windows-x64.exe` to install, or `Lumen-Windows-x64.zip` for the portable build |
| **macOS** | `.dmg` to install, or `.zip` — choose `arm64` for Apple silicon, `x64` for Intel |
| **Linux x64** | `Lumen-Linux-x64.AppImage`, or `Lumen-Linux-x64.deb` for Debian/Ubuntu |

## What it does

- **Library that stays saved** — add files, scan folders, drag and drop, or press **Ctrl+V / ⌘V** to paste copied files, file paths, or a stream link (like VLC). Music and video items carry clear note/film icons everywhere. Search, filter by audio/video, sort by recently added, name, type, size, duration, or modified date, and pick a layout — **Poster** (default), Grid, List, or Compact.
- **Real playback controls** — play/pause, skip, seek with frame previews, speed from 0.25× to 3×, volume boost to 130%, stable volume, shuffle, and repeat.
- **Right-click anywhere** — browser-style menus that make sense for media: Play next, Add to queue, Show in folder, Copy path/link, queue move/remove, player speed/aspect/A-B loop/snapshot, sort/view/filter with checkmarks, recent media, and normal Cut/Copy/Paste in text fields.
- **VLC-style power, Lumen look** — resume where you left off, A-B loop, frame snapshots (PNG to Pictures/Lumen), aspect ratio (Auto/16:9/4:3/21:9/Fill), equalizer presets, audio/subtitle delay, recent media, `.m3u` playlist save/load, and an Open network stream dialog.
- **Video tools** — zoom and pan, split-view comparison, picture in picture, fullscreen, and audio/subtitle track selection.
- **More formats** — Chromium plays common formats inline; mpv handles the rest (bundled on Windows).
- **Your look, your language, your size** — a slim icon rail, floating glass player bar, and cinematic Poster cards in Dark, Light, or System theme; compact UI with a Settings **Interface & text size** control (Small/Normal/Large, applied live), English/French interface, smooth animations that respect reduced-motion settings.
- **Updates that just work** — Settings shows your version with a **Check for updates** button and an automatic-updates toggle. Lumen checks the latest GitHub release, downloads the right installer for your computer with a progress bar, and verifies it. On **Windows** it installs silently (no wizard clicks) and relaunches Lumen; on **macOS** the new app replaces the old one and reopens; on **Linux** the AppImage replaces itself and relaunches, while a deb install is updated through the release page.

![Playing video in Lumen](docs/images/player-video.png)

![Lumen library in Poster layout](docs/images/library-poster.png)

![Settings in Lumen](docs/images/settings.png)

![Update downloaded and ready to install silently](docs/images/settings-updates.png)

![Right-click menu in Lumen](docs/images/context-menu.png)

Watch the [showcase video](docs/images/lumen-showcase.mp4) — the real app moving through the library, player, layouts, themes, and settings.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right | Seek back or forward 10 seconds |
| Up / Down | Raise or lower volume |
| M | Mute or unmute |
| F | Toggle fullscreen |
| N / P | Next / previous item |
| Ctrl+O / ⌘O | Open media files |
| Ctrl+K / ⌘K | Search the library |
| Ctrl+V / ⌘V | Paste copied files, paths, or a stream link |
| Right-click | Context menu for the item, queue, player, or library |

## Playback notes

Windows packages include the mpv runtime. On macOS and Linux, install mpv for formats Chromium cannot play (`brew install mpv`, or `sudo apt install mpv`); some mpv-backed video opens in a separate playback window while Lumen keeps the controls. DRM-protected, damaged, and uncommon files may not play.

## Build from source

See [`Lumen Player/README.md`](Lumen%20Player/README.md) for developer setup, packaging, and tests.

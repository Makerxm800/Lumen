# Lumen Player

Lumen is a desktop player for your local music and videos. It combines playback controls, a searchable media library, and a play queue in a modern interface.

## Download

Get **[Lumen v1.7.0](https://github.com/Makerxm800/Lumen/releases/tag/v1.7.0)** from GitHub Releases:

- **Windows x64:** download `Lumen-Windows-x64.exe` to install, or `Lumen-Windows-x64.zip` for the portable build.
- **Mac:** download the `.dmg` for the usual install, or the `.zip`. Choose `arm64` for Apple silicon or `x64` for Intel Macs.

Lumen is currently released for Windows x64 and macOS. The release page includes all available downloads and release notes.

## What it does

- Add media files or scan folders into a library that stays saved between launches. Search, filter by audio or video, and sort by recently added, name, or type.
- Play, pause, skip tracks, seek, change speed and volume, mute, shuffle, and repeat. Choose available audio and subtitle tracks.
- Preview frames while scrubbing supported inline video. Zoom and pan video, or compare it with another browser-playable video.
- Choose Light, Dark, or System appearance; switch between English and French; and adjust motion, ambient visuals, volume boost, and stable volume.
- Check for updates from the app. Windows and macOS builds can download an update in the background and install it when you quit or choose **Restart and install**.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| Space | Play or pause |
| Left / Right | Seek back or forward 10 seconds |
| Up / Down | Raise or lower volume |
| M | Mute or unmute |
| F | Toggle fullscreen |
| N / P | Next / previous item |
| Ctrl+O (Windows) / ⌘O (Mac) | Open media files |
| Ctrl+K (Windows) / ⌘K (Mac) | Search the library |

## Playback notes

Lumen uses Chromium to play media it supports and mpv for additional formats. Windows packages include the mpv runtime. On macOS, install mpv for formats that need it; [Homebrew](https://brew.sh/) users can run `brew install mpv`. Some mpv-backed video opens in a separate playback window on macOS. DRM-protected, damaged, and uncommon files may not play.

## Build from source

See [`Lumen Player/README.md`](Lumen%20Player/README.md) for developer setup, platform-specific playback requirements, packaging, and more implementation details.


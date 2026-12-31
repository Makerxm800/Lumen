const { contextBridge, ipcRenderer, webUtils } = require("electron");

// Sandboxed preload scripts may only require "electron" (plus events/timers/url
// polyfills) — requiring node:url here previously killed the whole bridge, so
// the app silently ran without any desktop features. Keep this file free of
// Node imports; the file:// builder below is pure string work and is covered
// by the same logic tests as electron/shared.js.
function fileUrlForPath(filePath) {
  const value = String(filePath || "").replaceAll("\\", "/");
  if (value.startsWith("//")) {
    const [host, ...rest] = value.slice(2).split("/");
    return `file://${host}/${rest.map(encodeURIComponent).join("/")}`;
  }
  const absolute = /^[a-zA-Z]:\//.test(value) || !value.startsWith("/") ? `/${value}` : value;
  const encoded = absolute.split("/").map((part, index) =>
    index === 1 && /^[a-zA-Z]:$/.test(part) ? part : encodeURIComponent(part)
  ).join("/");
  return `file://${encoded}`;
}

contextBridge.exposeInMainWorld("lumen", Object.freeze({
  version: () => ipcRenderer.invoke("app:version"),
  platform: () => ipcRenderer.invoke("app:platform"),
  isAdmin: () => ipcRenderer.invoke("app:is-admin"),
  restartAsAdmin: () => ipcRenderer.invoke("app:restart-admin"),
  loadState: () => ipcRenderer.invoke("app:state-load"),
  pendingOpenFiles: () => ipcRenderer.invoke("app:pending-open-files"),
  saveState: (state) => ipcRenderer.invoke("app:state-save", state),
  openFiles: () => ipcRenderer.invoke("files:open"),
  openFolder: () => ipcRenderer.invoke("files:folder"),
  scanFolder: (directory) => ipcRenderer.invoke("files:scan", directory),
  statFiles: (files) => ipcRenderer.invoke("files:stat", files),
  revealFile: (file) => ipcRenderer.invoke("files:reveal", file),
  openExternal: (url) => ipcRenderer.invoke("external:open", url),
  fileUrl: fileUrlForPath,
  pathForFile: (file) => webUtils.getPathForFile(file),
  clipboardFiles: () => ipcRenderer.invoke("clipboard:files"),
  saveSnapshot: (dataUrl, name) => ipcRenderer.invoke("snapshot:save", dataUrl, name),
  mpvSnapshot: (name) => ipcRenderer.invoke("snapshot:mpv", name),
  savePlaylist: (content) => ipcRenderer.invoke("playlist:save", content),
  mpvOpen: (file, options) => ipcRenderer.invoke("mpv:open", file, options),
  mpvCommand: (operation, value) => ipcRenderer.invoke("mpv:command", operation, value),
  mpvState: () => ipcRenderer.invoke("mpv:state"),
  mpvTracks: () => ipcRenderer.invoke("mpv:tracks"),
  mpvStop: () => ipcRenderer.invoke("mpv:stop"),
  checkUpdate: () => ipcRenderer.invoke("update:check"),
  downloadUpdate: (release) => ipcRenderer.invoke("update:download", release),
  applyUpdate: (downloaded) => ipcRenderer.invoke("update:apply", downloaded),
  onUpdateProgress: (callback) => {
    const listener = (_event, progress) => callback(progress && typeof progress === "object" ? progress : {});
    ipcRenderer.on("update-progress", listener);
    return () => ipcRenderer.removeListener("update-progress", listener);
  },
  onPlaybackError: (callback) => {
    const listener = (_event, message) => callback(String(message));
    ipcRenderer.on("playback-error", listener);
    return () => ipcRenderer.removeListener("playback-error", listener);
  },
  onOpenMedia: (callback) => {
    const listener = (_event, files) => callback(Array.isArray(files) ? files : []);
    ipcRenderer.on("open-media", listener);
    return () => ipcRenderer.removeListener("open-media", listener);
  }
}));

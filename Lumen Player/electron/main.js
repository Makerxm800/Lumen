const { app, BrowserWindow, clipboard, dialog, ipcMain, shell } = require("electron");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const net = require("node:net");
const { spawn, spawnSync } = require("node:child_process");
const { pipeline } = require("node:stream/promises");
const { Readable, Transform } = require("node:stream");
const {
  MEDIA_EXTENSIONS,
  LIBRARY_SORTS,
  assetForPlatform,
  updatePlanForPlatform,
  windowsSilentInstallArgs,
  validateDownloadSize,
  manualUpdateAsset,
  isNewerVersion,
  isMediaPath,
  isValidUpdateDownloadUrl,
  mediaKind,
  mediaPathsFromArgv
} = require("./shared");

// app.getVersion() returns the Electron version when running unpackaged
// scripts; package.json is the single source of truth in every mode.
let APP_VERSION = app.getVersion();
try { APP_VERSION = require("../package.json").version || APP_VERSION; } catch {}
const SETTINGS_FILE = path.join(app.getPath("userData"), "library.json");
const MPV_PATH = process.platform === "win32"
  ? path.join(process.resourcesPath, "runtime", "mpv.exe")
  : null;
const DEFAULT_STATE = {
  language: "system",
  library: [],
  librarySort: "recent",
  libraryView: "poster",
  volume: 80,
  speed: 1,
  repeat: 0,
  shuffle: false,
  ambient: true,
  volumeBoost: false,
  stableVolume: false,
  annotations: true,
  theme: "dark",
  smoothAnimations: true,
  autoUpdate: true,
  lastVolume: 80,
  libraryMeta: {},
  uiSize: "small",
  resumePlayback: true,
  resumePositions: {},
  recent: [],
  eqPreset: "flat",
  audioDelay: 0,
  subtitleDelay: 0,
  aspectRatio: "auto",
  queue: []
};

let mainWindow;
let mpvProcess;
let mpvSocketPath;
let mpvRequestId = 1;
let mpvTracksCache = [];
let autoUpdateEnabled = true;
let stagedUpdate = null;
let updateApplyStarted = false;
let pendingOpenFiles = mediaPathsFromArgv(process.argv, app.isPackaged);
let rendererReady = false;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 760,
    minHeight: 540,
    title: "Lumen Player",
    icon: path.join(__dirname, "..", "icon.png"),
    backgroundColor: "#0d0b14",
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.setMenuBarVisibility(false);
  mainWindow.webContents.on("context-menu", (event) => event.preventDefault());
  mainWindow.loadFile(path.join(__dirname, "..", "renderer", "index.html"));
  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });
}

function getMpvExecutable() {
  if (process.platform === "win32") {
    return fs.existsSync(MPV_PATH) ? MPV_PATH : null;
  }
  const choices = ["/opt/homebrew/bin/mpv", "/usr/local/bin/mpv", "/opt/local/bin/mpv", "/usr/bin/mpv", "/snap/bin/mpv"];
  const known = choices.find((candidate) => fs.existsSync(candidate));
  if (known) return known;
  for (const dir of String(process.env.PATH || "").split(path.delimiter)) {
    if (!dir) continue;
    const candidate = path.join(dir, "mpv");
    try { fs.accessSync(candidate, fs.constants.X_OK); return candidate; } catch {}
  }
  return null;
}

function mpvMissingError() {
  if (process.platform === "win32") return new Error("The bundled mpv playback runtime is missing. Reinstall the Windows package.");
  if (process.platform === "darwin") return new Error("This format needs mpv. Install it with Homebrew (brew install mpv), then try again.");
  return new Error("This format needs mpv. Install it with your package manager (for example: sudo apt install mpv), then try again.");
}

function isAdministrator() {
  if (process.platform !== "win32") return typeof process.getuid === "function" && process.getuid() === 0;
  try {
    const result = spawnSync("powershell.exe", [
      "-NoProfile", "-NonInteractive", "-Command",
      "[Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent() | ForEach-Object { $_.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator) }"
    ], { encoding: "utf8", windowsHide: true, timeout: 5000 });
    return result.status === 0 && result.stdout.trim().toLowerCase() === "true";
  } catch { return false; }
}

function relaunchAsAdministrator() {
  if (process.platform !== "win32") throw new Error("Administrator restart is only available on Windows.");
  if (isAdministrator()) return false;
  return new Promise((resolve, reject) => {
    const child = spawn("powershell.exe", [
      "-NoProfile", "-NonInteractive", "-Command",
      "Start-Process -FilePath $env:LUMEN_EXECUTABLE -Verb RunAs"
    ], {
      env: { ...process.env, LUMEN_EXECUTABLE: process.execPath },
      windowsHide: true,
      stdio: "ignore"
    });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) { app.quit(); resolve(true); }
      else reject(new Error("Administrator access was cancelled or could not be started."));
    });
  });
}

function ipcAddress() {
  if (process.platform === "win32") return `\\\\.\\pipe\\lumen-electron-mpv-${process.pid}`;
  return path.join(app.getPath("temp"), `lumen-electron-mpv-${process.pid}.sock`);
}

function startMpv() {
  if (mpvProcess && mpvProcess.exitCode === null) return true;
  const executable = getMpvExecutable();
  if (!executable) throw mpvMissingError();
  mpvSocketPath = ipcAddress();
  if (process.platform !== "win32") { try { fs.rmSync(mpvSocketPath, { force: true }); } catch {} }
  const args = [
    `--input-ipc-server=${mpvSocketPath}`,
    "--idle=yes", "--keep-open=yes", "--no-terminal", "--title=Lumen Player",
    "--volume-max=130", "--autofit=960x540"
  ];
  mpvProcess = spawn(executable, args, {
    windowsHide: true,
    stdio: "ignore",
    cwd: path.isAbsolute(executable) ? path.dirname(executable) : undefined
  });
  mpvProcess.on("error", (error) => {
    if (mainWindow && !mainWindow.isDestroyed()) mainWindow.webContents.send("playback-error", `Could not start mpv: ${error.message}`);
  });
  mpvProcess.on("exit", () => { mpvProcess = null; mpvTracksCache = []; });
  return true;
}

function mpvRequest(command, timeoutMs = 1500) {
  if (!mpvProcess || mpvProcess.exitCode !== null) throw new Error("The playback engine is not running.");
  const requestId = mpvRequestId++;
  const payload = JSON.stringify({ command, request_id: requestId }) + "\n";
  return new Promise((resolve, reject) => {
    let finished = false;
    let buffer = "";
    let socket;
    let connectionAttempts = 0;
    const timeout = setTimeout(() => complete(new Error("mpv did not respond in time.")), timeoutMs);
    function connect() {
      if (finished) return;
      connectionAttempts++;
      socket = net.createConnection(mpvSocketPath);
      socket.once("connect", () => socket.write(payload));
      socket.on("data", (chunk) => {
        buffer += chunk.toString();
        let newline;
        // mpv also sends unsolicited event lines on this socket; only the
        // line carrying our request_id is the answer.
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline);
          buffer = buffer.slice(newline + 1);
          if (!line.trim()) continue;
          let message;
          try { message = JSON.parse(line); } catch { continue; }
          if (message.request_id !== requestId) continue;
          if (message.error && message.error !== "success") complete(new Error(message.error));
          else complete(null, message.data);
          return;
        }
      });
      socket.once("error", (error) => {
        socket.destroy();
        if (connectionAttempts < 15 && !finished) setTimeout(connect, 40);
        else complete(error);
      });
    }
    function complete(error, result) {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      if (socket) socket.destroy();
      if (error) reject(error);
      else resolve(result);
    }
    connect();
  });
}

async function readState() {
  if (!mpvProcess || mpvProcess.exitCode !== null) return { running: false, tracks: [] };
  const [position, duration, paused] = await Promise.all([
    mpvRequest(["get_property", "time-pos"]),
    mpvRequest(["get_property", "duration"]),
    mpvRequest(["get_property", "pause"])
  ]);
  let eof = false;
  if (Number.isFinite(duration) && Number.isFinite(position) && position >= duration - 0.35) {
    eof = Boolean(await mpvRequest(["get_property", "eof-reached"]));
  }
  return { running: true, position: Number(position) || 0, duration: Number(duration) || 0, paused: Boolean(paused), eof, tracks: mpvTracksCache };
}

function sanitizeState(state) {
  const input = state && typeof state === "object" ? state : {};
  const isLibraryEntry = (item) => typeof item === "string" &&
    (isMediaPath(item) || /^https?:\/\//i.test(item));
  const library = Array.isArray(input.library)
    ? [...new Set(input.library.filter(isLibraryEntry))].slice(0, 20000)
    : [];
  const librarySet = new Set(library);
  const libraryMeta = {};
  if (input.libraryMeta && typeof input.libraryMeta === "object") {
    for (const [key, value] of Object.entries(input.libraryMeta)) {
      if (!librarySet.has(key) || !value || typeof value !== "object") continue;
      const meta = {};
      for (const field of ["size", "modified", "duration"]) {
        const num = Number(value[field]);
        if (Number.isFinite(num) && num > 0) meta[field] = num;
      }
      if (Object.keys(meta).length) libraryMeta[key] = meta;
    }
  }
  return {
    ...DEFAULT_STATE,
    language: ["system", "en", "fr"].includes(input.language) ? input.language : "system",
    librarySort: LIBRARY_SORTS.includes(input.librarySort) ? input.librarySort : "recent",
    libraryView: ["poster", "grid", "list", "compact"].includes(input.libraryView) ? input.libraryView : "poster",
    volume: Math.max(0, Math.min(input.volumeBoost ? 130 : 100, Number(input.volume) || 0)),
    lastVolume: Math.max(1, Math.min(130, Number(input.lastVolume) || 80)),
    speed: Math.max(0.25, Math.min(3, Number(input.speed) || 1)),
    repeat: Math.max(0, Math.min(2, Number(input.repeat) || 0)),
    shuffle: Boolean(input.shuffle), ambient: input.ambient !== false,
    volumeBoost: Boolean(input.volumeBoost), stableVolume: Boolean(input.stableVolume),
    annotations: input.annotations !== false,
    theme: ["dark", "light", "system"].includes(input.theme) ? input.theme : "dark",
    smoothAnimations: input.smoothAnimations !== false,
    autoUpdate: input.autoUpdate !== false,
    uiSize: ["small", "normal", "large"].includes(input.uiSize) ? input.uiSize : "small",
    resumePlayback: input.resumePlayback !== false,
    resumePositions: Object.fromEntries(
      Object.entries(input.resumePositions && typeof input.resumePositions === "object" ? input.resumePositions : {})
        .filter(([key, value]) => librarySet.has(key) && value && Number.isFinite(Number(value.position)) && Number(value.position) > 0)
        .slice(0, 2000)
        .map(([key, value]) => [key, {
          position: Math.max(0, Number(value.position) || 0),
          duration: Math.max(0, Number(value.duration) || 0)
        }])
    ),
    recent: Array.isArray(input.recent)
      ? [...new Set(input.recent.filter(isLibraryEntry))].slice(0, 30)
      : [],
    eqPreset: ["flat", "bass", "vocal", "treble", "night"].includes(input.eqPreset) ? input.eqPreset : "flat",
    audioDelay: Math.max(-2000, Math.min(2000, Math.round(Number(input.audioDelay) || 0))),
    subtitleDelay: Math.max(-2000, Math.min(2000, Math.round(Number(input.subtitleDelay) || 0))),
    aspectRatio: ["auto", "16:9", "4:3", "21:9", "fill"].includes(input.aspectRatio) ? input.aspectRatio : "auto",
    queue: Array.isArray(input.queue)
      ? [...new Set(input.queue.filter((item) => librarySet.has(item)))].slice(0, 20000)
      : [],
    library,
    libraryMeta
  };
}

async function loadState() {
  try {
    const parsed = JSON.parse(await fsp.readFile(SETTINGS_FILE, "utf8"));
    const safe = sanitizeState(parsed);
    autoUpdateEnabled = safe.autoUpdate;
    return safe;
  } catch {
    autoUpdateEnabled = true;
    return { ...DEFAULT_STATE, library: [], libraryMeta: {} };
  }
}

let saveStateChain = Promise.resolve();
function saveState(state) {
  if (!state || typeof state !== "object") return Promise.resolve(false);
  const safe = sanitizeState(state);
  // Serialize writes: concurrent saves sharing one .tmp file raced and lost
  // renames (ENOENT) when playback/settings persisted at the same moment.
  const write = async () => {
    await fsp.mkdir(path.dirname(SETTINGS_FILE), { recursive: true });
    autoUpdateEnabled = safe.autoUpdate;
    const temporary = `${SETTINGS_FILE}.${process.pid}.tmp`;
    await fsp.writeFile(temporary, JSON.stringify(safe, null, 2));
    await fsp.rename(temporary, SETTINGS_FILE);
    return true;
  };
  saveStateChain = saveStateChain.then(write, write);
  return saveStateChain;
}

function listFile(file) {
  return {
    path: file,
    name: path.basename(file, path.extname(file)),
    extension: path.extname(file).slice(1).toUpperCase(),
    kind: mediaKind(file)
  };
}

async function scanFolder(root) {
  const found = [];
  const stack = [root];
  const skip = new Set(["node_modules", ".git", "windows", "$recycle.bin", "system volume information", "program files", "program files (x86)"]);
  while (stack.length && found.length < 20000) {
    const dir = stack.pop();
    let entries;
    try { entries = await fsp.readdir(dir, { withFileTypes: true }); } catch { continue; }
    for (const entry of entries) {
      if (entry.name.startsWith(".") || skip.has(entry.name.toLowerCase())) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (entry.isFile() && MEDIA_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) found.push(full);
    }
  }
  return found;
}

async function snapshotPath(name) {
  const safe = String(name || "Lumen snapshot").replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Lumen snapshot";
  const stamp = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
  let directory = process.env.LUMEN_SNAPSHOT_DIR || "";
  if (!directory) {
    try { directory = path.join(app.getPath("pictures"), "Lumen"); }
    catch { directory = path.join(app.getPath("downloads"), "Lumen"); }
  }
  await fsp.mkdir(directory, { recursive: true });
  return path.join(directory, `${safe} ${stamp}.png`);
}

function registerIpc() {
  ipcMain.handle("app:version", () => APP_VERSION);
  ipcMain.handle("app:platform", () => process.platform);
  ipcMain.handle("app:is-admin", () => isAdministrator());
  ipcMain.handle("app:restart-admin", () => relaunchAsAdministrator());
  ipcMain.handle("app:state-load", loadState);
  ipcMain.handle("app:pending-open-files", () => {
    rendererReady = true;
    const files = pendingOpenFiles.filter((file) => isMediaPath(file));
    pendingOpenFiles = [];
    return files;
  });
  ipcMain.handle("app:state-save", (_event, state) => saveState(state));
  ipcMain.handle("files:open", async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: "Add media to Lumen",
      properties: ["openFile", "multiSelections"],
      filters: [{ name: "Media", extensions: [...MEDIA_EXTENSIONS].map((ext) => ext.slice(1)) }, { name: "All files", extensions: ["*"] }]
    });
    return result.canceled ? [] : result.filePaths;
  });
  ipcMain.handle("files:folder", async () => {
    const result = await dialog.showOpenDialog(mainWindow, { title: "Add a media folder", properties: ["openDirectory"] });
    if (result.canceled || !result.filePaths[0]) return [];
    return scanFolder(result.filePaths[0]);
  });
  ipcMain.handle("files:scan", (_event, directory) => {
    if (typeof directory !== "string" || !path.isAbsolute(directory)) return [];
    return scanFolder(directory);
  });
  ipcMain.handle("files:stat", async (_event, files) => {
    const list = Array.isArray(files) ? files.filter((f) => typeof f === "string").slice(0, 20000) : [];
    const out = {};
    await Promise.all(list.map(async (file) => {
      try {
        const stat = await fsp.stat(file);
        if (stat.isFile()) out[file] = { size: stat.size, modified: stat.mtimeMs };
      } catch {}
    }));
    return out;
  });
ipcMain.handle("clipboard:files", () => {
    // Files copied in Explorer/Finder/Files don't always surface in the
    // renderer's paste event, so read the OS clipboard file list here.
    try {
      const formats = clipboard.availableFormats();
      if (process.platform === "win32" && formats.includes("FileNameW")) {
        const raw = clipboard.readBuffer("FileNameW").toString("utf16le").replace(/\0.*$/s, "");
        return raw ? [raw] : [];
      }
      if (process.platform === "darwin" && formats.includes("NSFilenamesPboardType")) {
        const plist = clipboard.read("NSFilenamesPboardType");
        return [...plist.matchAll(/<string>([^<]+)<\/string>/g)].map((match) =>
          match[1].replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">"));
      }
      const text = clipboard.readText() || "";
      return text.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith("file://"))
        .map((line) => { try { return decodeURIComponent(new URL(line).pathname); } catch { return ""; } })
        .filter(Boolean);
    } catch { return []; }
  });
  ipcMain.handle("files:reveal", (_event, file) => {
    if (typeof file === "string" && path.isAbsolute(file)) shell.showItemInFolder(file);
  });
  ipcMain.handle("external:open", (_event, value) => {
    const url = new URL(String(value));
    if (url.protocol !== "https:") throw new Error("Only secure links can be opened.");
    return shell.openExternal(url.href);
  });
  ipcMain.handle("mpv:open", async (_event, file, config) => {
    const isStream = typeof file === "string" && /^https?:\/\//i.test(file);
    if (isStream) { try { new URL(file); } catch { throw new Error("That stream link is not valid."); } }
    else if (typeof file !== "string" || !path.isAbsolute(file) || !fs.existsSync(file)) throw new Error("That media file is no longer available.");
    startMpv();
    await mpvRequest(["set_property", "volume-max", config?.volumeBoost ? 130 : 100]);
    await mpvRequest(["set_property", "speed", Number(config?.speed) || 1]);
    await mpvRequest(["set_property", "sid", config?.annotations === false ? "no" : "auto"]);
    await mpvRequest(["set_property", "audio-delay", (Number(config?.audioDelay) || 0) / 1000]).catch(() => {});
    await mpvRequest(["set_property", "sub-delay", (Number(config?.subtitleDelay) || 0) / 1000]).catch(() => {});
    const aspectMap = { "16:9": "16:9", "4:3": "4:3", "21:9": "21:9" };
    await mpvRequest(["set_property", "video-aspect-override", aspectMap[config?.aspectRatio] || "no"]).catch(() => {});
    // mpv keeps filters while its idle process is reused for the next file.
    // Reset our named filter first so a previous track cannot leak settings.
    await mpvRequest(["af", "remove", "@lumen"]).catch(() => {});
    if (config?.stableVolume) await mpvRequest(["af", "add", "@lumen:acompressor=threshold=0.12:ratio=3"]).catch(() => {});
    await mpvRequest(["loadfile", file, "replace"]);
    mpvTracksCache = [];
    return true;
  });
  ipcMain.handle("mpv:command", async (_event, operation, value) => {
    const allowed = new Set(["play", "pause", "toggle", "seek", "volume", "volume-max", "speed", "fullscreen", "sid", "aid", "annotations", "stable-volume", "stop", "audio-delay", "sub-delay", "aspect", "ab-loop", "snapshot"]);
    if (!allowed.has(operation)) throw new Error("That playback action is not supported.");
    if (!mpvProcess || mpvProcess.exitCode !== null) return false;
    switch (operation) {
      case "play": return mpvRequest(["set_property", "pause", false]);
      case "pause": return mpvRequest(["set_property", "pause", true]);
      case "toggle": return mpvRequest(["cycle", "pause"]);
      case "seek": return mpvRequest(["seek", Number(value) || 0, "absolute"]);
      case "volume": return mpvRequest(["set_property", "volume", Math.max(0, Math.min(130, Number(value) || 0))]);
      case "volume-max": return mpvRequest(["set_property", "volume-max", value ? 130 : 100]);
      case "speed": return mpvRequest(["set_property", "speed", Math.max(0.25, Math.min(3, Number(value) || 1))]);
      case "fullscreen": return mpvRequest(["cycle", "fullscreen"]);
      case "sid": return mpvRequest(["set_property", "sid", value === null ? "no" : Number(value)]);
      case "aid": return mpvRequest(["set_property", "aid", Number(value)]);
      case "annotations": return mpvRequest(["set_property", "sid", value ? "auto" : "no"]);
      case "stable-volume": {
        const args = value
          ? ["af", "add", "@lumen:acompressor=threshold=0.12:ratio=3"]
          : ["af", "remove", "@lumen"];
        return mpvRequest(args).catch(() => false);
      }
      case "audio-delay": return mpvRequest(["set_property", "audio-delay", Math.max(-2, Math.min(2, (Number(value) || 0) / 1000))]);
      case "sub-delay": return mpvRequest(["set_property", "sub-delay", Math.max(-2, Math.min(2, (Number(value) || 0) / 1000))]);
      case "aspect": {
        const map = { "16:9": "16:9", "4:3": "4:3", "21:9": "21:9" };
        return mpvRequest(["set_property", "video-aspect-override", map[value] || "no"]).catch(() => false);
      }
      case "ab-loop": {
        const a = value && Number.isFinite(Number(value.a)) ? Number(value.a) : "no";
        const b = value && Number.isFinite(Number(value.b)) ? Number(value.b) : "no";
        await mpvRequest(["set_property", "ab-loop-a", a]).catch(() => {});
        return mpvRequest(["set_property", "ab-loop-b", b]).catch(() => false);
      }
      case "snapshot": {
        const target = await snapshotPath(value);
        await mpvRequest(["screenshot-to-file", target, "video"]);
        return target;
      }
      case "stop": return mpvRequest(["stop"]);
    }
  });
  ipcMain.handle("mpv:state", async () => {
    if (!mpvProcess || mpvProcess.exitCode !== null) return { running: false, tracks: [] };
    try {
      const result = await readState();
      return result;
    } catch {
      return { running: Boolean(mpvProcess), tracks: mpvTracksCache };
    }
  });
  ipcMain.handle("mpv:tracks", async () => {
    if (!mpvProcess || mpvProcess.exitCode !== null) return [];
    const tracks = await mpvRequest(["get_property", "track-list"]);
    mpvTracksCache = Array.isArray(tracks) ? tracks.filter((track) => ["audio", "sub"].includes(track.type)).map((track) => ({
      id: track.id,
      type: track.type,
      selected: Boolean(track.selected),
      label: track.title || track.lang || `${track.type === "sub" ? "Subtitle" : "Audio"} ${track.id}`
    })) : [];
    return mpvTracksCache;
  });
  ipcMain.handle("mpv:stop", async () => {
    if (!mpvProcess || mpvProcess.exitCode !== null) return false;
    try { await mpvRequest(["quit"]); } catch { mpvProcess.kill(); }
    return true;
  });
  ipcMain.handle("snapshot:save", async (_event, dataUrl, name) => {
    const match = /^data:image\/png;base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl || ""));
    if (!match) throw new Error("That snapshot image is not valid.");
    const target = await snapshotPath(name);
    await fsp.writeFile(target, Buffer.from(match[1], "base64"));
    return target;
  });
  ipcMain.handle("snapshot:mpv", async (_event, name) => {
    if (!mpvProcess || mpvProcess.exitCode !== null) throw new Error("No mpv video is playing to snapshot.");
    const target = await snapshotPath(name);
    await mpvRequest(["screenshot-to-file", target, "video"]);
    return target;
  });
  ipcMain.handle("playlist:save", async (_event, content) => {
    const text = String(content || "");
    if (!text.startsWith("#EXTM3U") || text.length > 5 * 1024 * 1024) throw new Error("That playlist is not valid.");
    if (process.env.LUMEN_PLAYLIST_DIR) {
      await fsp.mkdir(process.env.LUMEN_PLAYLIST_DIR, { recursive: true });
      const target = path.join(process.env.LUMEN_PLAYLIST_DIR, "Lumen Playlist.m3u");
      await fsp.writeFile(target, text, "utf8");
      return target;
    }
    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Save playlist",
      defaultPath: "Lumen Playlist.m3u",
      filters: [{ name: "Playlist", extensions: ["m3u"] }]
    });
    if (result.canceled || !result.filePath) return "";
    await fsp.writeFile(result.filePath, text, "utf8");
    return result.filePath;
  });
  ipcMain.handle("update:check", checkForUpdate);
  ipcMain.handle("update:download", (_event, release) => downloadUpdate(release));
  ipcMain.handle("update:apply", (_event, downloaded) => applyUpdate(downloaded));
}

function sendUpdateProgress(progress) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("update-progress", progress);
  }
}

async function checkForUpdate() {
  const plan = updatePlanForPlatform(process.platform, process.arch, process.env);
  const assetName = plan?.assetName || null;
  const manualAsset = manualUpdateAsset(process.platform, process.arch);
  if (!assetName && !manualAsset) throw new Error("Update checks are not available for this platform build.");
  const response = await fetch("https://api.github.com/repos/Makerxm800/Lumen/releases/latest", {
    headers: { "User-Agent": "Lumen-Electron-Updater", "Accept": "application/vnd.github+json" }
  });
  if (!response.ok) throw new Error(`GitHub update check failed (${response.status}).`);
  const release = await response.json();
  const tag = release.tag_name;
  const version = String(tag || "").replace(/^v/, "");
  if (!version) throw new Error("The latest GitHub release has no version tag.");
  if (!isNewerVersion(version, APP_VERSION)) return { current: true, version: APP_VERSION };
  if (!assetName) {
    // Linux .deb / unpackaged: the package manager owns the install, so
    // report the release honestly with a download link instead of swapping
    // files behind the user's back.
    const manual = (release.assets || []).find((item) => item.name === manualAsset);
    return {
      current: false,
      manual: true,
      release: { version, pageUrl: release.html_url, assetName: manualAsset, assetUrl: manual?.browser_download_url || release.html_url, assetSize: Number(manual?.size) || 0 }
    };
  }
  const asset = (release.assets || []).find((item) => item.name === assetName);
  if (!asset?.browser_download_url) throw new Error(`The latest release does not include ${assetName}.`);
  return {
    current: false,
    release: {
      version,
      pageUrl: release.html_url,
      assetName,
      assetUrl: asset.browser_download_url,
      assetSize: Number(asset.size) || 0,
      kind: plan.kind
    }
  };
}

async function downloadUpdate(release) {
  if (!release || typeof release.assetName !== "string" || typeof release.assetUrl !== "string") throw new Error("The update details are invalid.");
  const plan = updatePlanForPlatform(process.platform, process.arch, process.env);
  const expected = plan?.assetName || null;
  if (!expected || release.assetName !== expected || !isValidUpdateDownloadUrl(release.assetUrl, expected)) {
    throw new Error("The update download link did not match this platform.");
  }
  const expectedSize = Number(release.assetSize) || 0;
  const response = await fetch(release.assetUrl, { headers: { "User-Agent": "Lumen-Electron-Updater" }, redirect: "follow" });
  if (!response.ok || !response.body) throw new Error(`Update download failed (${response.status}).`);
  const total = expectedSize || Number(response.headers?.get?.("content-length")) || 0;
  const updatesDirectory = path.join(app.getPath("userData"), "updates");
  await fsp.mkdir(updatesDirectory, { recursive: true });
  const destination = path.join(updatesDirectory, release.assetName);
  const temp = `${destination}.part`;
  const limit = 600 * 1024 * 1024;
  let received = 0;
  let lastProgressAt = 0;
  sendUpdateProgress({ phase: "downloading", received: 0, total, percent: 0, version: release.version, assetName: expected });
  const counter = new Transform({
    transform(chunk, _encoding, callback) {
      received += chunk.length;
      if (received > limit) { callback(new Error("The update package is unexpectedly large.")); return; }
      const now = Date.now();
      if (now - lastProgressAt >= 120) {
        lastProgressAt = now;
        sendUpdateProgress({
          phase: "downloading", received, total,
          percent: total > 0 ? Math.min(100, Math.round((received / total) * 100)) : null,
          version: release.version, assetName: expected
        });
      }
      callback(null, chunk);
    }
  });
  try {
    await pipeline(Readable.fromWeb(response.body), counter, fs.createWriteStream(temp));
    const verdict = validateDownloadSize(received, expectedSize);
    if (!verdict.ok) throw new Error(verdict.reason);
    await fsp.rm(destination, { force: true });
    await fsp.rename(temp, destination);
  } catch (error) {
    await fsp.rm(temp, { force: true }).catch(() => {});
    sendUpdateProgress({ phase: "error", received, total, message: error.message, version: release.version, assetName: expected });
    throw error;
  }
  stagedUpdate = { path: destination, version: release.version, assetName: release.assetName, size: received, kind: plan.kind };
  sendUpdateProgress({ phase: "ready", received, total: total || received, percent: 100, version: release.version, assetName: expected });
  return stagedUpdate;
}

async function applyUpdate(downloaded) {
  if (!downloaded || typeof downloaded.path !== "string" || typeof downloaded.assetName !== "string") throw new Error("The downloaded update details are invalid.");
  const plan = updatePlanForPlatform(process.platform, process.arch, process.env);
  const expected = plan?.assetName || null;
  const updatesDirectory = path.resolve(app.getPath("userData"), "updates");
  const archivePath = path.resolve(downloaded.path);
  if (!expected || downloaded.assetName !== expected || path.dirname(archivePath) !== updatesDirectory || path.basename(archivePath) !== expected || !fs.existsSync(archivePath)) {
    throw new Error("The update package is not a verified package for this installation.");
  }
  // Re-validate the staged file on disk right before installing: a partial
  // or swapped file must never reach the installer.
  const stat = await fsp.stat(archivePath);
  const verdict = validateDownloadSize(stat.size, Number(downloaded.size) || 0);
  if (!verdict.ok) throw new Error(verdict.reason);
  sendUpdateProgress({ phase: "installing", received: stat.size, total: stat.size, percent: 100, version: downloaded.version, assetName: expected });

  if (process.platform === "win32") {
    // Real silent install: a detached helper waits for Lumen to exit (so no
    // file is locked), runs the downloaded NSIS installer with /S (no
    // wizard) and --force-run (relaunch the new version), logs the result,
    // and relaunches the previous build if the installer fails.
    const helperPath = path.join(updatesDirectory, "apply-update.ps1");
    const silentArgs = windowsSilentInstallArgs().map((arg) => `'${arg}'`).join(",");
    const helper = `param([int]$ProcessId,[string]$InstallerPath,[string]$FallbackExe,[string]$LogPath)\n$ErrorActionPreference = 'Stop'\nfunction Log($msg) { try { Add-Content -LiteralPath $LogPath -Value ("{0} {1}" -f (Get-Date -Format o), $msg) } catch {} }\ntry {\n  Wait-Process -Id $ProcessId -ErrorAction SilentlyContinue\n  Log "Installing $InstallerPath silently"\n  $proc = Start-Process -FilePath $InstallerPath -ArgumentList @(${silentArgs}) -Wait -PassThru\n  Log "Installer exit code $($proc.ExitCode)"\n  if ($proc.ExitCode -ne 0) { throw "Installer exited with code $($proc.ExitCode)" }\n} catch {\n  Log "Silent update failed: $_"\n  if (Test-Path -LiteralPath $FallbackExe) { Start-Process -FilePath $FallbackExe }\n}\n`;
    await fsp.writeFile(helperPath, helper, "utf8");
    const child = spawn("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-File", helperPath,
      "-ProcessId", String(process.pid), "-InstallerPath", archivePath,
      "-FallbackExe", process.execPath, "-LogPath", path.join(updatesDirectory, "update.log")],
      { detached: true, windowsHide: true, stdio: "ignore" });
    child.once("error", (error) => { updateApplyStarted = false; stagedUpdate = downloaded; console.error("Could not start the update helper:", error); });
    updateApplyStarted = true;
    stagedUpdate = null;
    child.unref();
    app.quit();
    return true;
  }

  if (process.platform === "darwin") {
    let bundlePath = path.dirname(process.execPath);
    while (bundlePath !== path.dirname(bundlePath) && !bundlePath.endsWith(".app")) bundlePath = path.dirname(bundlePath);
    if (!bundlePath.endsWith(".app")) throw new Error("Could not locate the Lumen application bundle for updating.");
    await fsp.access(path.dirname(bundlePath), fs.constants.W_OK);
    const helperPath = path.join(updatesDirectory, "apply-update.sh");
    const helper = `#!/bin/sh\nset -eu\npid="$1"; archive="$2"; target="$3"\nwhile kill -0 "$pid" 2>/dev/null; do sleep 1; done\nparent="$(dirname "$target")"\nstage="$(mktemp -d "$parent/.lumen-update.XXXXXX")"\nbackup="$target.lumen-old"\ncleanup() { rm -rf "$stage"; }\ntrap cleanup EXIT\nditto -x -k "$archive" "$stage"\nfresh="$(find "$stage" -type d -name '*.app' -print -quit)"\n[ -n "$fresh" ] || { echo 'No application bundle in update archive' >&2; exit 1; }\nrm -rf "$backup"\nmv "$target" "$backup"\nif ditto "$fresh" "$target"; then rm -rf "$backup"; open "$target"; else rm -rf "$target"; mv "$backup" "$target"; exit 1; fi\n`;
    await fsp.writeFile(helperPath, helper, { encoding: "utf8", mode: 0o700 });
    const child = spawn("/bin/sh", [helperPath, String(process.pid), archivePath, bundlePath], { detached: true, stdio: "ignore" });
    child.once("error", (error) => { updateApplyStarted = false; stagedUpdate = downloaded; console.error("Could not start the update helper:", error); });
    updateApplyStarted = true;
    stagedUpdate = null;
    child.unref();
    app.quit();
    return true;
  }

  if (process.platform === "linux" && plan.kind === "appimage-replace") {
    // Replace the running AppImage file with the validated download, then
    // relaunch it. The old file is kept until the new one is in place; any
    // failure leaves the current install untouched and reports honestly.
    const target = path.resolve(process.env.APPIMAGE);
    const staged = `${target}.lumen-new`;
    await fsp.copyFile(archivePath, staged);
    await fsp.chmod(staged, 0o755);
    const stagedStat = await fsp.stat(staged);
    if (stagedStat.size !== stat.size) {
      await fsp.rm(staged, { force: true }).catch(() => {});
      throw new Error("The staged AppImage did not match the downloaded update.");
    }
    await fsp.rename(staged, target);
    const child = spawn(target, [], { detached: true, stdio: "ignore", env: { ...process.env, APPIMAGE: target } });
    child.once("error", (error) => { updateApplyStarted = false; console.error("Could not relaunch the updated AppImage:", error); });
    updateApplyStarted = true;
    stagedUpdate = null;
    child.unref();
    app.quit();
    return true;
  }
  throw new Error("Automatic installation is not supported on this platform.");
}

function flushPendingOpenFiles() {
  if (!pendingOpenFiles.length || !mainWindow || mainWindow.isDestroyed()) return;
  const files = pendingOpenFiles.filter((file) => isMediaPath(file));
  pendingOpenFiles = [];
  if (files.length) mainWindow.webContents.send("open-media", files);
}

function queueOpenFiles(files) {
  const media = (files || []).filter((file) => isMediaPath(file));
  if (!media.length) return;
  pendingOpenFiles.push(...media);
  if (rendererReady && mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
    flushPendingOpenFiles();
  }
}

// macOS "Open with Lumen" / file association.
app.on("open-file", (event, file) => {
  event.preventDefault();
  queueOpenFiles([file]);
});

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    queueOpenFiles(mediaPathsFromArgv(argv, app.isPackaged));
  });
}

app.whenReady().then(async () => {
  registerIpc();
  await loadState();
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("before-quit", (event) => {
  if (stagedUpdate && autoUpdateEnabled && !updateApplyStarted) {
    event.preventDefault();
    const pending = stagedUpdate;
    applyUpdate(pending).catch((error) => {
      console.error("Automatic update installation failed:", error);
      stagedUpdate = null;
      updateApplyStarted = true;
      app.quit();
    });
    return;
  }
  if (mpvProcess && mpvProcess.exitCode === null) mpvProcess.kill();
  if (process.platform !== "win32" && mpvSocketPath) { try { fs.rmSync(mpvSocketPath, { force: true }); } catch {} }
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });


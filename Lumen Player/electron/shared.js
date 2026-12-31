const MEDIA_EXTENSIONS = new Set([
  ".mp4", ".m4v", ".mkv", ".avi", ".mov", ".wmv", ".webm", ".flv", ".mpg", ".mpeg", ".m2ts", ".mts",
  ".ts", ".3gp", ".ogv", ".vob", ".asf", ".rm", ".rmvb", ".mp3", ".flac", ".wav", ".ogg", ".oga",
  ".opus", ".m4a", ".aac", ".wma", ".aiff", ".aif", ".ape", ".ac3", ".amr", ".wv"
]);

const AUDIO_EXTENSIONS = new Set([
  ".mp3", ".flac", ".wav", ".ogg", ".oga", ".opus", ".m4a", ".aac", ".wma", ".aiff", ".aif",
  ".ape", ".ac3", ".amr", ".wv"
]);

const BROWSER_VIDEO_EXTENSIONS = new Set([".mp4", ".m4v", ".webm", ".ogv"]);
const BROWSER_AUDIO_EXTENSIONS = new Set([".mp3", ".wav", ".ogg", ".oga", ".opus", ".m4a", ".aac", ".flac"]);

const LIBRARY_SORTS = ["recent", "name-asc", "name-desc", "type", "size-desc", "size-asc", "duration-desc", "modified-desc"];

function extensionOf(filePath) {
  const name = String(filePath || "").split(/[\\/]/).pop() || "";
  const index = name.lastIndexOf(".");
  return index > 0 ? name.slice(index).toLowerCase() : "";
}

function mediaKind(filePath) {
  const ext = extensionOf(filePath);
  if (AUDIO_EXTENSIONS.has(ext)) return "audio";
  if (MEDIA_EXTENSIONS.has(ext)) return "video";
  return "unknown";
}

function isMediaPath(filePath) {
  return typeof filePath === "string" && MEDIA_EXTENSIONS.has(extensionOf(filePath));
}

function shouldUseBrowser(filePath, canPlayType) {
  const ext = extensionOf(filePath);
  const kind = mediaKind(filePath);
  if (kind === "audio" && BROWSER_AUDIO_EXTENSIONS.has(ext)) return Boolean(canPlayType("audio", ext));
  if (kind === "video" && BROWSER_VIDEO_EXTENSIONS.has(ext)) return Boolean(canPlayType("video", ext));
  return false;
}

// The asset the in-app updater downloads for each platform, and how it is
// installed once downloaded:
// - Windows: the real NSIS installer (.exe), run silently with /S, then the
//   installer relaunches Lumen (--force-run). No wizard clicks.
// - macOS: the .zip app bundle, swapped in place by a helper, then reopened.
// - Linux: only when Lumen itself is running as an AppImage (APPIMAGE env
//   set by the AppImage runtime) can it replace its own file and relaunch.
//   A .deb install belongs to the package manager, so that path stays manual
//   (release page) instead of pretending to self-update.
function updatePlanForPlatform(platform, arch, env = {}) {
  if (platform === "win32" && arch === "x64") {
    return { assetName: "Lumen-Windows-x64.exe", kind: "nsis-silent" };
  }
  if (platform === "darwin" && (arch === "arm64" || arch === "x64")) {
    return { assetName: `Lumen-macOS-${arch}.zip`, kind: "zip-swap" };
  }
  if (platform === "linux" && arch === "x64" && env && typeof env.APPIMAGE === "string" && env.APPIMAGE) {
    return { assetName: "Lumen-Linux-x64.AppImage", kind: "appimage-replace" };
  }
  return null;
}

function assetForPlatform(platform, arch, env = {}) {
  return updatePlanForPlatform(platform, arch, env)?.assetName || null;
}

// Silent NSIS arguments: /S = no wizard, --force-run = relaunch Lumen when
// the install finishes (electron-builder NSIS template support).
function windowsSilentInstallArgs() {
  return ["/S", "--force-run"];
}

// A downloaded update is only trusted when its byte count matches the size
// GitHub reported for the asset. Unknown size still needs a sane floor so a
// truncated/error page can never be staged as an installer.
function validateDownloadSize(received, expected) {
  const got = Number(received) || 0;
  const want = Number(expected) || 0;
  if (got < 1024) return { ok: false, reason: "The update package looks incomplete." };
  if (want > 0 && got !== want) {
    return { ok: false, reason: `The update download was incomplete (${got} of ${want} bytes). Try again.` };
  }
  return { ok: true, reason: "" };
}

function manualUpdateAsset(platform, arch) {
  if (platform === "linux" && arch === "x64") return "Lumen-Linux-x64.AppImage";
  return null;
}

function parseVersion(version) {
  const match = String(version).replace(/^v/i, "").match(/^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/);
  if (!match) return null;
  return { parts: match.slice(1, 4).map(Number), prerelease: match[4] || "" };
}

function isNewerVersion(candidate, current) {
  const a = parseVersion(candidate);
  const b = parseVersion(current);
  if (!a || !b) return false;
  for (let i = 0; i < 3; i++) {
    if (a.parts[i] !== b.parts[i]) return a.parts[i] > b.parts[i];
  }
  if (!a.prerelease && b.prerelease) return true;
  if (a.prerelease && !b.prerelease) return false;
  return a.prerelease.localeCompare(b.prerelease, undefined, { numeric: true }) > 0;
}

function filterLibrary(paths, query) {
  const normalized = String(query || "").trim().toLocaleLowerCase();
  return paths.filter((entry) => {
    const path = typeof entry === "string" ? entry : entry.path;
    const name = typeof entry === "string" ? "" : entry.name || "";
    return normalized ? `${name} ${path}`.toLocaleLowerCase().includes(normalized) : true;
  });
}

function compareNames(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" });
}

// items: [{ name, kind, index, size?, duration?, modified? }] — returns a new
// sorted array; unknown metadata sorts last for size/duration/modified.
function sortLibrary(items, order) {
  const sorted = [...items];
  const meta = (item, key) => {
    const value = Number(item?.[key]);
    return Number.isFinite(value) && value > 0 ? value : null;
  };
  const byMeta = (key, direction) => (a, b) => {
    const av = meta(a, key);
    const bv = meta(b, key);
    if (av === null && bv === null) return compareNames(a.name, b.name);
    if (av === null) return 1;
    if (bv === null) return -1;
    return direction * (av - bv) || compareNames(a.name, b.name);
  };
  switch (order) {
    case "name-asc": sorted.sort((a, b) => compareNames(a.name, b.name)); break;
    case "name-desc": sorted.sort((a, b) => compareNames(b.name, a.name)); break;
    case "type":
      sorted.sort((a, b) => String(a.kind).localeCompare(String(b.kind)) || compareNames(a.name, b.name));
      break;
    case "size-desc": sorted.sort(byMeta("size", -1)); break;
    case "size-asc": sorted.sort(byMeta("size", 1)); break;
    case "duration-desc": sorted.sort(byMeta("duration", -1)); break;
    case "modified-desc": sorted.sort(byMeta("modified", -1)); break;
    case "recent":
    default:
      sorted.sort((a, b) => (Number(b.index) || 0) - (Number(a.index) || 0));
  }
  return sorted;
}

// Next queue index. Shuffle never repeats the current track when avoidable.
function nextQueueIndex({ length, current, direction = 1, shuffle = false, random = Math.random }) {
  if (!length) return -1;
  if (shuffle && length > 1 && direction > 0) {
    let index = Math.floor(random() * length);
    if (index === current) index = (index + 1) % length;
    return index;
  }
  if (current < 0) return direction > 0 ? 0 : length - 1;
  return (current + direction + length) % length;
}

// Pure file:// URL builder (the sandboxed preload cannot require node:url).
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

// Media file paths passed on the command line (file associations, "Open with").
// argv is process.argv; isPackaged decides how many leading entries to skip.
function mediaPathsFromArgv(argv, isPackaged) {
  const args = (argv || []).slice(isPackaged ? 1 : 2);
  return args.filter((arg) => typeof arg === "string" && !arg.startsWith("-") && isMediaPath(arg));
}

function isValidUpdateDownloadUrl(assetUrl, assetName) {
  try {
    const url = new URL(String(assetUrl));
    const parts = url.pathname.split("/");
    return url.protocol === "https:" &&
      url.hostname === "github.com" &&
      parts.length === 7 &&
      parts[1] === "Makerxm800" && parts[2] === "Lumen" &&
      parts[3] === "releases" && parts[4] === "download" &&
      parts[6] === assetName;
  } catch {
    return false;
  }
}

module.exports = {
  MEDIA_EXTENSIONS,
  AUDIO_EXTENSIONS,
  LIBRARY_SORTS,
  mediaKind,
  extensionOf,
  isMediaPath,
  shouldUseBrowser,
  assetForPlatform,
  updatePlanForPlatform,
  windowsSilentInstallArgs,
  validateDownloadSize,
  manualUpdateAsset,
  parseVersion,
  isNewerVersion,
  filterLibrary,
  sortLibrary,
  nextQueueIndex,
  fileUrlForPath,
  mediaPathsFromArgv,
  isValidUpdateDownloadUrl
};

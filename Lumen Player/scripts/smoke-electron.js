// Lumen end-to-end smoke test.
//
// Boots the real Electron main process with a throwaway userData directory,
// seeds a library with real generated media, drives the renderer like a user
// (play, seek, pause, sort, search, settings), and fails loudly on any
// broken step or renderer console error.
//
//   npm run smoke                      # checks only
//   LUMEN_SHOTS=../docs/images npm run smoke   # also capture screenshots
//
// Needs a display; on headless Linux run under xvfb-run.
const { app, BrowserWindow } = require("electron");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { spawnSync } = require("node:child_process");

const APP_DIR = path.join(__dirname, "..");
const SHOTS_DIR = process.env.LUMEN_SHOTS ? path.resolve(process.env.LUMEN_SHOTS) : null;
if (SHOTS_DIR) fs.mkdirSync(SHOTS_DIR, { recursive: true });

const workDir = fs.mkdtempSync(path.join(os.tmpdir(), "lumen-smoke-"));
const mediaDir = path.join(workDir, "media");
const userData = path.join(workDir, "userData");
fs.mkdirSync(mediaDir, { recursive: true });
fs.mkdirSync(userData, { recursive: true });
app.setPath("userData", userData);
app.disableHardwareAcceleration();

function makeWav(name, seconds, freq) {
  const sampleRate = 22050;
  const samples = sampleRate * seconds;
  const buffer = Buffer.alloc(44 + samples * 2);
  buffer.write("RIFF", 0); buffer.writeUInt32LE(36 + samples * 2, 4);
  buffer.write("WAVEfmt ", 8); buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22);
  buffer.writeUInt32LE(sampleRate, 24); buffer.writeUInt32LE(sampleRate * 2, 28);
  buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36); buffer.writeUInt32LE(samples * 2, 40);
  for (let i = 0; i < samples; i++) {
    buffer.writeInt16LE(Math.round(Math.sin(2 * Math.PI * freq * i / sampleRate) * 12000), 44 + i * 2);
  }
  const out = path.join(mediaDir, name);
  fs.writeFileSync(out, buffer);
  return out;
}

function makeMedia() {
  const ffmpeg = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  let files = [];
  try {
  if (ffmpeg.status === 0) {
    const run = (args) => {
      const result = spawnSync("ffmpeg", ["-y", "-v", "error", ...args], { encoding: "utf8" });
      if (result.status !== 0) throw new Error(`ffmpeg failed: ${result.stderr}`);
    };
    const video = (name, c0, c1, seconds, freq) => {
      const out = path.join(mediaDir, name);
      run([
        "-f", "lavfi", "-i",
        `gradients=s=960x540:c0=${c0}:c1=${c1}:c2=0x0ea5e9:c3=0x111827:x0=0:y0=0:x1=960:y1=540:d=${seconds}:r=30`,
        "-f", "lavfi", "-i", `sine=frequency=${freq}:d=${seconds}`,
        "-shortest", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", out
      ]);
      files.push(out);
    };
    const audio = (name, seconds, freq, codec) => {
      const out = path.join(mediaDir, name);
      run(["-f", "lavfi", "-i", `sine=frequency=${freq}:d=${seconds}`, "-c:a", codec, out]);
      files.push(out);
    };
    video("Aurora Skies.mp4", "0x7c3aed", "0xec4899", 16, 440);
    video("Ocean Drive.mp4", "0x0ea5e9", "0x22c55e", 14, 523);
    audio("Midnight City.mp3", 18, 330, "libmp3lame");
    audio("Golden Hour.mp3", 21, 392, "libmp3lame");
    audio("Northern Lights.flac", 15, 262, "flac");
  }
  } catch (error) {
    // ffmpeg present but unusable (missing codecs etc.): fall through to the
    // hand-written WAV set instead of dying before any check runs.
    console.log(`ffmpeg media generation failed (${error.message}); using WAV fallback`);
    files = [];
  }
  if (!files.length) {
    // No usable ffmpeg (e.g. a bare CI runner): write a full multi-item WAV
    // library by hand, with the same titles the checks look for. A single
    // fallback file used to crash later checks that index library row [1],
    // sort/search/recent/playlist by title, etc. Aurora is the longest file
    // so sort-by-size still puts it first. Video-only checks are skipped in
    // this mode; CI installs ffmpeg so the full set runs there.
    console.log("ffmpeg unavailable; using hand-written WAV fallback media");
    files = [
      makeWav("Aurora Skies.wav", 21, 440),
      makeWav("Ocean Drive.wav", 14, 523),
      makeWav("Midnight City.wav", 18, 330),
      makeWav("Golden Hour.wav", 17, 392),
      makeWav("Northern Lights.wav", 15, 262)
    ];
  }
  return files.sort();
}

const externalMediaDir = process.env.LUMEN_MEDIA_DIR;
const media = externalMediaDir
  ? fs.readdirSync(externalMediaDir).filter((f) => /\.(mp4|m4v|mkv|webm|mp3|flac|wav|ogg|opus|m4a|aac)$/i.test(f)).sort().map((f) => path.join(externalMediaDir, f))
  : makeMedia();
if (!media.length) throw new Error("no smoke media available");
fs.writeFileSync(path.join(userData, "library.json"), JSON.stringify({
  language: "en", library: media, librarySort: "recent", libraryView: "poster",
  volume: 80, lastVolume: 80, speed: 1, repeat: 0, shuffle: false, ambient: true,
  volumeBoost: false, stableVolume: false, annotations: true,
  theme: "dark", smoothAnimations: true, autoUpdate: false, libraryMeta: {}
}, null, 2));

const results = [];
function check(name, ok, detail = "") {
  results.push({ name, ok: Boolean(ok) });
  console.log(`${ok ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const consoleErrors = [];
app.on("web-contents-created", (_event, contents) => {
  contents.on("console-message", (event) => {
    if (event.level === "error") consoleErrors.push(event.message);
  });
  contents.on("preload-error", (_e, preloadPath, error) => {
    consoleErrors.push(`preload ${preloadPath}: ${error.message}`);
  });
});

// Snapshot/playlist destinations + mocked GitHub latest-release response so
// the updater check is exercised honestly without network or dialogs.
const snapshotDir = path.join(workDir, "snapshots");
const playlistDir = path.join(workDir, "playlists");
process.env.LUMEN_SNAPSHOT_DIR = snapshotDir;
process.env.LUMEN_PLAYLIST_DIR = playlistDir;
let mockLatestTag = "v1.9.0";
// Pretend Lumen is running as an AppImage so the Linux self-update path
// (download -> size validation -> ready to install) is exercised for real,
// with only the GitHub responses mocked. The install click itself is not
// pressed here: it would replace this dummy file and relaunch it.
process.env.APPIMAGE = path.join(workDir, "Lumen.AppImage");
fs.writeFileSync(process.env.APPIMAGE, "dummy-appimage");
const updatePayload = Buffer.alloc(2_500_000, 7);
const realFetch = global.fetch;
global.fetch = async (url, options) => {
  const href = String(url);
  if (href.includes("api.github.com/repos/Makerxm800/Lumen/releases/latest")) {
    return {
      ok: true, status: 200,
      json: async () => ({
        tag_name: mockLatestTag,
        html_url: `https://github.com/Makerxm800/Lumen/releases/tag/${mockLatestTag}`,
        assets: [
          { name: "Lumen-Linux-x64.AppImage", size: updatePayload.length, browser_download_url: `https://github.com/Makerxm800/Lumen/releases/download/${mockLatestTag}/Lumen-Linux-x64.AppImage` },
          { name: "Lumen-Windows-x64.exe", size: updatePayload.length, browser_download_url: `https://github.com/Makerxm800/Lumen/releases/download/${mockLatestTag}/Lumen-Windows-x64.exe` },
          { name: "Lumen-macOS-arm64.zip", size: updatePayload.length, browser_download_url: `https://github.com/Makerxm800/Lumen/releases/download/${mockLatestTag}/Lumen-macOS-arm64.zip` }
        ]
      })
    };
  }
  if (href.includes("/releases/download/") && href.endsWith("Lumen-Linux-x64.AppImage")) {
    return new Response(updatePayload, { status: 200, headers: { "content-length": String(updatePayload.length) } });
  }
  return realFetch(url, options);
};

require(path.join(APP_DIR, "electron", "main.js"));

app.whenReady().then(async () => {
  try {
    await sleep(700);
    const win = BrowserWindow.getAllWindows()[0];
    if (!win) throw new Error("main window was not created");
    win.setSize(1280, 800);
    const wc = win.webContents;
    // Name the current section and wrap every renderer call so a failure
    // reports WHICH step threw (plus renderer console errors) instead of
    // Electron's bare "Script failed to execute" harness error.
    let currentStep = "boot";
    const step = (name) => { currentStep = name; console.log(`STEP ${name}`); };
    const js = async (code) => {
      try {
        return await wc.executeJavaScript(code, true);
      } catch (error) {
        throw new Error(
          `step "${currentStep}" renderer script failed: ${String(code).slice(0, 240)}` +
          (consoleErrors.length ? ` | renderer console errors: ${consoleErrors.join(" | ")}` : " | no renderer console errors captured"),
          { cause: error }
        );
      }
    };
    const waitFor = async (description, code, timeoutMs = 10000) => {
      const deadline = Date.now() + timeoutMs;
      for (;;) {
        if (await js(code)) return;
        if (Date.now() > deadline) throw new Error(`step "${currentStep}" timed out waiting for ${description}`);
        await sleep(250);
      }
    };
    const shot = async (name) => {
      if (!SHOTS_DIR) return;
      const image = await wc.capturePage();
      fs.writeFileSync(path.join(SHOTS_DIR, name), image.toPNG());
      console.log("screenshot", name);
    };
    const contextMenuOn = async (findCode) => {
      await js(`(() => { const el = ${findCode}; if (!el) throw new Error('context menu target not found'); const r = el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.left + 30, clientY: r.top + 20 })); })()`);
      await sleep(350);
      return js(`[...document.querySelectorAll('#contextMenu .context-item')].map(e => e.textContent.trim()).join(' | ')`);
    };
    const clickMenuItem = async (label) => {
      const clicked = await js(`(() => { const item = [...document.querySelectorAll('#contextMenu .context-item, .context-submenu .context-item')].find(e => e.textContent.includes(${JSON.stringify(label)})); if (item) item.click(); return Boolean(item); })()`);
      await sleep(450);
      return clicked;
    };
    await sleep(1400);
    step("boot and library load");
    await waitFor("queue to populate", `document.querySelector('#queueCount')?.textContent === '${media.length}'`);
    check("preload bridge is available", await js(`typeof window.lumen`) === "object");
    check("exactly one circular settings gear, in the rail", await js(`document.querySelectorAll('#settingsButton').length`) === 1
      && await js(`Boolean(document.querySelector('.sidebar #settingsButton'))`));
    check("library loaded from disk", await js(`document.querySelector('#queueCount').textContent`) === String(media.length),
      `${media.length} items`);
    await shot("player-empty.png");

    step("video playback");
    const hasVideo = media.some((file) => file.endsWith(".mp4"));
    if (hasVideo) {
      await js(`[...document.querySelectorAll('.queue-item')].find(e => e.textContent.includes('Aurora')).click()`);
      await sleep(2600);
      const video = await js(`({t: document.querySelector('#videoPlayer').currentTime, d: document.querySelector('#videoPlayer').duration, paused: document.querySelector('#videoPlayer').paused, title: document.querySelector('#trackTitle').textContent})`);
      check("video plays", video.t > 0.5 && !video.paused && video.title === "Aurora Skies", JSON.stringify(video));
      await shot("player-video.png");

      await js(`(() => { const s = seekSlider; s.value = '80'; s.dispatchEvent(new Event('input', {bubbles:true})); s.dispatchEvent(new Event('change', {bubbles:true})); })()`);
      await sleep(1000);
      const seeked = await js(`document.querySelector('#videoPlayer').currentTime`);
      check("seek lands at 8s", Math.abs(seeked - 8) < 2.5, `${seeked.toFixed(1)}s`);

      await js(`document.querySelector('#playButton').click()`);
      await sleep(450);
      check("pause works", await js(`document.querySelector('#videoPlayer').paused`) === true);
      await js(`document.querySelector('#playButton').click()`);
      await sleep(650);
      check("resume works", await js(`document.querySelector('#videoPlayer').paused`) === false);

      // Snapshot frame -> real PNG file + toast with path
      await js(`document.querySelector('#snapshotButton').click()`);
      await sleep(900);
      const snapshotFiles = fs.existsSync(snapshotDir) ? fs.readdirSync(snapshotDir).filter((f) => f.endsWith(".png")) : [];
      check("snapshot saves a PNG frame", snapshotFiles.length >= 1, snapshotFiles.join(","));
      check("snapshot toast shows the path", (await js(`document.querySelector('#toast').textContent`)).includes(".png"));

      // Aspect ratio chip cycles and measurably changes the video box
      const ratioOf = () => js(`(() => { const r = document.querySelector('#videoPlayer').getBoundingClientRect(); return r.width / r.height; })()`);
      await js(`document.querySelector('#aspectButton').click()`); await sleep(400); // 16:9
      await js(`document.querySelector('#aspectButton').click()`); await sleep(500); // 4:3
      const ratio43 = await ratioOf();
      check("aspect ratio 4:3 applies", Math.abs(ratio43 - 4 / 3) < 0.12, ratio43.toFixed(2));
      await js(`document.querySelector('#aspectButton').click()`); await sleep(300); // 21:9
      await js(`document.querySelector('#aspectButton').click()`); await sleep(300); // fill
      await js(`document.querySelector('#aspectButton').click()`); await sleep(400); // auto
      check("aspect ratio returns to Auto", (await js(`document.querySelector('#aspectLabel').textContent`)).includes("Auto"));

      // A-B loop engages and loops back to A
      const seekToSeconds = async (seconds) => {
        await js(`(() => { const s = seekSlider; s.value = String(${seconds} * 10); s.dispatchEvent(new Event('input', {bubbles:true})); s.dispatchEvent(new Event('change', {bubbles:true})); })()`);
        await sleep(650);
      };
      await seekToSeconds(5);
      await js(`document.querySelector('#abLoopButton').click()`); await sleep(300);
      await seekToSeconds(9);
      await js(`document.querySelector('#abLoopButton').click()`); await sleep(300);
      const abLabel = await js(`document.querySelector('#abLoopLabel').textContent`);
      check("A-B loop indicator shows the range", /0:0\d–0:0\d/.test(abLabel), abLabel);
      await seekToSeconds(8.6);
      await sleep(1600);
      const loopedTime = await js(`document.querySelector('#videoPlayer').currentTime`);
      check("A-B loop jumps back to A", loopedTime < 7.5, `${loopedTime.toFixed(1)}s`);
      await js(`document.querySelector('#abLoopButton').click()`); await sleep(300);

      // Player right-click menu: labels + Pause/Play actions
      const playerMenu = await contextMenuOn(`document.querySelector('#mediaStage')`);
      check("player context menu", ["Pause", "Snapshot frame", "Aspect ratio", "Fullscreen", "Split view"].every((x) => playerMenu.includes(x)), playerMenu.slice(0, 140));
      await clickMenuItem("Pause");
      check("player menu Pause works", await js(`document.querySelector('#videoPlayer').paused`) === true);
      await contextMenuOn(`document.querySelector('#mediaStage')`);
      await clickMenuItem("Play");
      await sleep(500);
      check("player menu Play works", await js(`document.querySelector('#videoPlayer').paused`) === false);

      // Queue right-click menu: move down then back up
      const queueFirstBefore = await js(`document.querySelectorAll('.queue-item')[0].dataset.path`);
      const queueMenu = await contextMenuOn(`document.querySelectorAll('.queue-item')[0]`);
      check("queue context menu", ["Play now", "Move down", "Remove from queue", "Copy file path"].every((x) => queueMenu.includes(x)), queueMenu.slice(0, 140));
      await clickMenuItem("Move down");
      const queueFirstAfter = await js(`document.querySelectorAll('.queue-item')[0].dataset.path`);
      check("queue menu Move down reorders", queueFirstAfter !== queueFirstBefore);
      await contextMenuOn(`document.querySelectorAll('.queue-item')[1]`);
      await clickMenuItem("Move up");
      check("queue menu Move up restores", (await js(`document.querySelectorAll('.queue-item')[0].dataset.path`)) === queueFirstBefore);

      // Resume where left off: pause at 12s, leave, come back near 12s
      await seekToSeconds(12);
      await js(`document.querySelector('#playButton').click()`); await sleep(600); // pause saves position
      await js(`[...document.querySelectorAll('.queue-item')].find(e => e.textContent.includes('Ocean')).click()`);
      await sleep(1600);
      await js(`[...document.querySelectorAll('.queue-item')].find(e => e.textContent.includes('Aurora')).click()`);
      await sleep(1800);
      const resumedAt = await js(`document.querySelector('#videoPlayer').currentTime`);
      check("resume restores saved position", resumedAt > 10, `${resumedAt.toFixed(1)}s`);

      await js(`document.querySelector('#nextButton').click()`);
      await sleep(1600);
      const nextTitle = await js(`document.querySelector('#trackTitle').textContent`);
      check("next advances the queue", nextTitle !== "Aurora Skies", nextTitle);
    }

    step("audio playback");
    const audioName = media.find((file) => /\.(mp3|wav|flac)$/.test(file));
    if (audioName) {
      const label = path.basename(audioName).replace(/\.[^.]+$/, "");
      await js(`[...document.querySelectorAll('.queue-item')].find(e => e.textContent.includes(${JSON.stringify(label)})).click()`);
      await sleep(2400);
      const audio = await js(`({t: document.querySelector('#audioPlayer').currentTime, paused: document.querySelector('#audioPlayer').paused, title: document.querySelector('#trackTitle').textContent})`);
      check("audio plays", audio.t > 0.5 && !audio.paused, JSON.stringify(audio));
      await shot("player-audio.png");
    }

    // Library: sort, search, views, metadata
    step("library layouts, menus, sort, search");
    await js(`document.querySelector('[data-page="library"]').click()`);
    await waitFor("library rows to render", `document.querySelectorAll('.library-row').length >= ${Math.min(media.length, 2)}`);
    await sleep(450);
    check("Poster layout is the default", await js(`document.querySelector('#libraryList').classList.contains('library-poster')`) === true);
    await shot("library-poster.png");
    const libraryMenu = await contextMenuOn(`document.querySelectorAll('.library-row')[1]`);
    check("library context menu", ["Play next", "Add to queue", "Show in folder", "Copy file path", "Remove from library"].every((x) => libraryMenu.includes(x)), libraryMenu.slice(0, 160));
    await shot("context-menu.png");
    const playNextPath = await js(`document.querySelectorAll('.library-row')[1].dataset.path`);
    await clickMenuItem("Play next");
    const queueOrder = await js(`[...document.querySelectorAll('.queue-item')].map(e => e.dataset.path)`);
    const currentQueuePath = await js(`document.querySelector('.queue-item.current')?.dataset.path || ''`);
    const expectedIndex = currentQueuePath ? queueOrder.indexOf(currentQueuePath) + 1 : 0;
    check("library menu Play next queues after current", queueOrder[expectedIndex] === playNextPath, `want ${playNextPath.split('/').pop()} after ${currentQueuePath.split('/').pop()}: ` + queueOrder.map((x) => x.split('/').pop()).join(' > '));
    for (const [button, cls, shotName] of [["libraryGridView", "library-grid", "library-grid.png"], ["libraryCompactView", "library-compact", null], ["libraryListView", null, "library-list.png"], ["libraryPosterView", "library-poster", null]]) {
      await js(`document.querySelector('#${button}').click()`);
      await sleep(550);
      const okLayout = cls
        ? await js(`document.querySelector('#libraryList').classList.contains('${cls}')`)
        : await js(`!document.querySelector('#libraryList').className.match(/library-(grid|poster|compact)/)`);
      check(`layout ${button} renders with type icons`, okLayout && await js(`Boolean(document.querySelector('.media-audio .library-type-icon svg'))`));
      if (shotName) await shot(shotName);
    }
    await js(`document.querySelector('#recentButton').click()`);
    await sleep(450);
    const recentMenu = await js(`[...document.querySelectorAll('#contextMenu .context-item')].map(e => e.textContent.trim()).join(' | ')`);
    check("recent media lists played items", recentMenu.includes("Aurora Skies"), recentMenu.slice(0, 140));
    await js(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
    await js(`document.querySelector('#streamButton').click()`);
    await sleep(450);
    check("network stream dialog opens", await js(`!document.querySelector('#streamOverlay').classList.contains('hidden')`) === true);
    await js(`(() => { document.querySelector('#streamUrlInput').value = 'not a url'; document.querySelector('#playStreamButton').click(); })()`);
    await sleep(450);
    check("stream dialog rejects invalid URLs", await js(`!document.querySelector('#streamOverlay').classList.contains('hidden')`) === true);
    await js(`document.querySelector('#cancelStream').click()`);
    await sleep(350);
    if (media.length > 1) {
      await js(`(() => { document.querySelector('#sortSelect').value = 'name-asc'; document.querySelector('#sortSelect').dispatchEvent(new Event('change', {bubbles:true})); })()`);
      await sleep(450);
      const first = await js(`document.querySelector('.library-row-name')?.textContent`);
      check("sort by name A-Z", first === "Aurora Skies", first);

      await js(`(() => { document.querySelector('#sortSelect').value = 'size-desc'; document.querySelector('#sortSelect').dispatchEvent(new Event('change', {bubbles:true})); })()`);
      await sleep(450);
      const largest = await js(`document.querySelector('.library-row-name')?.textContent`);
      check("sort by size puts the largest file first", /Aurora|Ocean/.test(largest || ""), largest);
      const meta = await js(`document.querySelector('.library-kind')?.textContent`);
      check("library shows size metadata", /\d+(\.\d+)? (KB|MB)/.test(meta || ""), meta);

      await js(`(() => { document.querySelector('#librarySearch').value = 'ocean'; document.querySelector('#librarySearch').dispatchEvent(new Event('input', {bubbles:true})); })()`);
      await sleep(450);
      check("search filters", await js(`document.querySelectorAll('.library-row').length`) === 1);
      await js(`(() => { document.querySelector('#librarySearch').value = ''; document.querySelector('#librarySearch').dispatchEvent(new Event('input', {bubbles:true})); document.querySelector('#libraryPosterView').click(); })()`);
      await sleep(550);
      await shot("library-list.png");
    }

    // Settings: theme, toggles, language
    step("settings, updater, theme, language");
    await js(`document.querySelector('#settingsButton').click()`);
    await sleep(750);
    await shot("settings.png");
    const version = await js(`document.querySelector('#appVersion').textContent`);
    check("settings shows current version", version === "v1.9.0", version);
    check("settings has Check for updates + auto toggle", await js(`document.querySelector('#checkUpdatesButton').textContent`) === "Check for updates"
      && await js(`Boolean(document.querySelector('#autoUpdateSwitch'))`));
    const themeHeight = () => js(`document.querySelector('.theme-card').getBoundingClientRect().height`);
    const smallHeight = await themeHeight();
    await js(`document.querySelector('[data-ui-size="large"]').click()`);
    await sleep(600);
    const largeHeight = await themeHeight();
    check("UI size Large measurably scales the UI", largeHeight > smallHeight * 1.12, `${smallHeight.toFixed(0)} -> ${largeHeight.toFixed(0)}`);
    await js(`document.querySelector('[data-ui-size="small"]').click()`);
    await sleep(500);
    check("UI size back to Small (compact default)", await js(`document.documentElement.dataset.uiSize`) === "small");
    await js(`(() => { const eq = document.querySelector('#eqSelect'); eq.value = 'bass'; eq.dispatchEvent(new Event('change', {bubbles:true})); document.querySelector('#audioDelayPlus').click(); })()`);
    await sleep(400);
    // Updater with mocked GitHub latest release: up to date, then update available (Linux manual path)
    await js(`document.querySelector('#checkUpdatesButton').scrollIntoView({ block: 'center' })`);
    await sleep(450);
    await js(`document.querySelector('#checkUpdatesButton').click()`);
    await sleep(900);
    const upToDate = await js(`document.querySelector('#updateStatus').textContent`);
    check("updater reports up to date (mocked v1.9.0)", upToDate.includes("latest version") && upToDate.includes("v1.9.0"), upToDate);
    mockLatestTag = "v2.0.0";
    await js(`document.querySelector('#checkUpdatesButton').click()`);
    await sleep(900);
    const updateAvailable = await js(`document.querySelector('#updateStatus').textContent`);
    const updateButton = await js(`document.querySelector('#downloadUpdateButton').textContent`);
    check("updater reports update available with version and asset", updateAvailable.includes("v2.0.0") && updateAvailable.includes("Lumen-Linux-x64.AppImage"), updateAvailable);
    check("AppImage updater offers a real download (not just the release page)", process.platform !== "linux" || updateButton.includes("Download update"), updateButton);
    if (process.platform === "linux") {
      await js(`document.querySelector('#downloadUpdateButton').click()`);
      await waitFor("update download to verify", `document.querySelector('#updateStatus').textContent.includes('verified')`, 15000);
      const progressLabel = await js(`document.querySelector('#updateProgressLabel').textContent`);
      const installButton = await js(`document.querySelector('#downloadUpdateButton').textContent`);
      check("update downloads with progress and size-verifies", progressLabel.includes("100%"), progressLabel);
      check("verified update offers silent install + relaunch", installButton.includes("Install now"), installButton);
      const stagedFile = path.join(userData, "updates", "Lumen-Linux-x64.AppImage");
      check("staged update file matches the asset size", fs.existsSync(stagedFile) && fs.statSync(stagedFile).size === updatePayload.length,
        fs.existsSync(stagedFile) ? `${fs.statSync(stagedFile).size} bytes` : "missing");
      await js(`document.querySelector('#updateStatus').scrollIntoView({ block: 'center' })`);
      await sleep(450);
      await shot("settings-updates.png");
    }
    await js(`document.querySelector('.settings-modal').scrollTop = 0`);
    await sleep(350);
    await js(`document.querySelector('#ambientSwitch').click()`);
    await sleep(300);
    check("ambient toggle switches off", await js(`document.querySelector('#ambientSwitch').getAttribute('aria-checked')`) === "false");
    await js(`document.querySelector('#ambientSwitch').click()`);
    await js(`document.querySelector('.settings-content').scrollTop = 0`);
    await sleep(300);
    await js(`document.querySelector('[data-theme-choice="light"]').click()`);
    await sleep(550);
    check("light theme applies", await js(`document.documentElement.dataset.theme`) === "light");
    await shot("settings-light.png");
    await js(`document.querySelector('[data-theme-choice="dark"]').click()`);
    await js(`(() => { document.querySelector('#languageSelect').value = 'fr'; document.querySelector('#languageSelect').dispatchEvent(new Event('change', {bubbles:true})); })()`);
    await sleep(450);
    check("French UI applies", await js(`document.querySelector('#settingsTitle').textContent`) === "Paramètres");
    await js(`(() => { document.querySelector('#languageSelect').value = 'en'; document.querySelector('#languageSelect').dispatchEvent(new Event('change', {bubbles:true})); document.querySelector('#closeSettings').click(); })()`);
    await sleep(450);


    // Paste (Ctrl+V) + drag/drop import, VLC-style
    step("paste and drag-drop import");
    const audioSource = media.find((file) => /\.(mp3|wav|flac)$/.test(file));
    let imported = 0;
    if (audioSource) {
      const pastedFile = path.join(mediaDir, "Pasted Tune" + path.extname(audioSource));
      const droppedFile = path.join(mediaDir, "Dropped Tune" + path.extname(audioSource));
      fs.copyFileSync(audioSource, pastedFile);
      fs.copyFileSync(audioSource, droppedFile);
      const before = Number(await js(`document.querySelector('#queueCount').textContent`));
      await js(`(() => {
        const event = new Event('paste', { bubbles: true, cancelable: true });
        Object.defineProperty(event, 'clipboardData', { value: { files: [], getData: (t) => t === 'text/uri-list' ? '' : ${JSON.stringify("")} } });
        document.body.dispatchEvent(event);
      })()`.replace('""', JSON.stringify(pastedFile)));
      await sleep(1400);
      const afterPaste = Number(await js(`document.querySelector('#queueCount').textContent`));
      const pasteTitle = await js(`document.querySelector('#trackTitle').textContent`);
      check("Ctrl+V paste adds and plays a copied file path", afterPaste === before + 1 && pasteTitle === "Pasted Tune", `${before} -> ${afterPaste}, ${pasteTitle}`);
      imported++;

      await js(`window.dispatchEvent(new Event('dragenter', { bubbles: true, cancelable: true }))`);
      await sleep(300);
      check("drag shows the drop overlay", await js(`document.querySelector('#dropOverlay').classList.contains('hidden')`) === false);
      const droppedUri = "file://" + droppedFile.split(path.sep).map(encodeURIComponent).join("/");
      await js(`(() => {
        const event = new Event('drop', { bubbles: true, cancelable: true });
        Object.defineProperty(event, 'dataTransfer', { value: { files: [], getData: (t) => t === 'text/uri-list' ? ${JSON.stringify("")} : '' } });
        document.body.dispatchEvent(event);
      })()`.replace('""', JSON.stringify(droppedUri)));
      await sleep(1200);
      const afterDrop = Number(await js(`document.querySelector('#queueCount').textContent`));
      check("drop adds media and hides the overlay", afterDrop === afterPaste + 1 &&
        await js(`document.querySelector('#dropOverlay').classList.contains('hidden')`) === true, `${afterPaste} -> ${afterDrop}`);
      imported++;
      const typeIcons = await js(`({audio: !!document.querySelector('.queue-type.audio svg'), video: !!document.querySelector('.queue-type.video svg'), libAudio: !!document.querySelector('.media-audio .library-type-icon svg'), libVideo: !!document.querySelector('.media-video .library-type-icon svg')})`);
      check("music and video icons show in queue and library", typeIcons.audio && typeIcons.libAudio && (typeIcons.video === typeIcons.libVideo), JSON.stringify(typeIcons));
    }

    // Playlist save + load round-trip through the real UI
    step("playlist save and load");
    await js(`document.querySelector('[data-page="library"]').click()`);
    await sleep(600);
    await js(`document.querySelector('#playlistButton').click()`);
    await sleep(450);
    await clickMenuItem("Save playlist");
    await sleep(700);
    const playlistFile = path.join(playlistDir, "Lumen Playlist.m3u");
    const playlistText = fs.existsSync(playlistFile) ? fs.readFileSync(playlistFile, "utf8") : "";
    check("playlist saves as .m3u", playlistText.startsWith("#EXTM3U") && playlistText.includes("Aurora Skies"), playlistText.slice(0, 60).replace(/\n/g, " "));
    const queueBeforeLoad = Number(await js(`document.querySelector('#queueCount').textContent`));
    await js(`(() => {
      const input = document.querySelector('#playlistFileInput');
      const transfer = new DataTransfer();
      transfer.items.add(new File([${JSON.stringify("")}], 'roundtrip.m3u', { type: 'audio/x-mpegurl' }));
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    })()`.replace('""', JSON.stringify(playlistText)));
    await sleep(1600);
    const queueAfterLoad = Number(await js(`document.querySelector('#queueCount').textContent`));
    check("playlist load restores the queue and plays", queueAfterLoad === queueBeforeLoad && (await js(`document.querySelector('#trackTitle').textContent`)) !== "Nothing playing", `${queueBeforeLoad} -> ${queueAfterLoad}`);

    // Persistence
    step("persistence");
    await sleep(900);
    const saved = JSON.parse(fs.readFileSync(path.join(userData, "library.json"), "utf8"));
    check("library persisted", Array.isArray(saved.library) && saved.library.length === media.length + imported, `${saved.library?.length} vs ${media.length}+${imported}`);
    check("metadata persisted", Object.keys(saved.libraryMeta || {}).length > 0,
      `${Object.keys(saved.libraryMeta || {}).length} entries`);
    check("final-pass settings persisted", saved.uiSize === "small" && saved.eqPreset === "bass" && saved.audioDelay === 50
      && ["poster", "grid", "list", "compact"].includes(saved.libraryView),
      JSON.stringify({ uiSize: saved.uiSize, eq: saved.eqPreset, delay: saved.audioDelay, view: saved.libraryView }));
    check("recent + resume persisted", (saved.recent || []).some((x) => x.includes("Aurora"))
      && Object.values(saved.resumePositions || {}).some((v) => v.position > 10),
      JSON.stringify({ recent: saved.recent?.length, resume: saved.resumePositions }));
    check("no renderer console errors", consoleErrors.length === 0, consoleErrors.join(" | "));

    const failed = results.filter((r) => !r.ok);
    console.log(`SMOKE ${results.length - failed.length}/${results.length} passed`);
    app.exit(failed.length ? 1 : 0);
  } catch (error) {
    console.error("SMOKE HARNESS ERROR", error);
    if (error.cause) console.error("caused by:", error.cause);
    console.error(`checks completed before failure: ${results.filter((r) => r.ok).length}/${results.length} passed`);
    if (consoleErrors.length) console.error("renderer console errors:", consoleErrors.join(" | "));
    app.exit(2);
  }
});

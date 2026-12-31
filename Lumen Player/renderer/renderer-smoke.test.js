const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const root = __dirname;
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const script = fs.readFileSync(path.join(root, "app.js"), "utf8");

function bootRenderer(savedState = {}) {
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://lumen.test/" });
  const { window } = dom;
  window.requestAnimationFrame = () => 1;
  let blobId = 0;
  window.URL.createObjectURL = () => `blob:http://lumen.test/media-${++blobId}`;
  window.URL.revokeObjectURL = () => {};
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.HTMLMediaElement.prototype.load = function () {};
  window.HTMLMediaElement.prototype.play = function () {
    this.dispatchEvent(new window.Event("play"));
    return Promise.resolve();
  };
  window.HTMLMediaElement.prototype.pause = function () {
    this.dispatchEvent(new window.Event("pause"));
  };
  window.HTMLMediaElement.prototype.canPlayType = (type) => /^(audio|video)\//.test(type) ? "probably" : "";
  window.localStorage.setItem("lumen-state", JSON.stringify(savedState));
  window.eval(script);
  return dom;
}

test("renderer boots with matching elements, no broken selectors, and an idle player", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length, "HTML element IDs must be unique");
  for (const [, selector] of script.matchAll(/\$\("#([^" ]+)"\)/g)) {
    assert.ok(ids.includes(selector), `renderer references missing #${selector}`);
  }

  const dom = bootRenderer();
  const { document } = dom.window;
  assert.equal(document.querySelector("#pageHeading").textContent, "Now Playing");
  assert.equal(document.querySelector("#trackTitle").textContent, "Nothing playing");
  assert.equal(document.querySelector("#appVersion").textContent, "v1.9.0");
  assert.equal(document.querySelector("#queueCount").textContent, "0");
  assert.equal(document.querySelector("#libraryEmpty").classList.contains("hidden"), false);
  assert.equal(document.querySelector("#addMediaButton"), null, "file import belongs on the Library page");
  assert.equal(document.querySelector("#scanFolderButton"), null, "folder import belongs on the Library page");
  dom.window.close();
});

test("Ctrl+K and Command+K focus and select Library search", () => {
  const dom = bootRenderer();
  const { document, KeyboardEvent } = dom.window;
  const search = document.querySelector("#librarySearch");
  const ctrlShortcut = new KeyboardEvent("keydown", { key: "k", ctrlKey: true, bubbles: true, cancelable: true });
  document.body.dispatchEvent(ctrlShortcut);
  assert.equal(ctrlShortcut.defaultPrevented, true);
  assert.equal(document.querySelector("#pageHeading").textContent, "Library");
  assert.equal(document.activeElement, search);

  search.value = "artist title";
  const commandShortcut = new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true, cancelable: true });
  search.dispatchEvent(commandShortcut);
  assert.equal(commandShortcut.defaultPrevented, true);
  assert.equal(search.selectionStart, 0);
  assert.equal(search.selectionEnd, search.value.length);
  assert.equal(document.querySelector("#librarySearchShortcut").textContent, "Ctrl K");
  dom.window.close();
});

test("media selection and play/pause controls update the player state", async () => {
  const dom = bootRenderer();
  const { window } = dom;
  const file = new window.File(["test audio"], "tone.mp3", { type: "audio/mpeg" });
  const input = window.document.querySelector("#browserFileInput");
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((resolve) => window.setTimeout(resolve, 0));

  assert.equal(window.document.querySelector("#trackTitle").textContent, "tone");
  assert.equal(window.document.querySelector("#copyPathButton").disabled, false);
  let copiedPath = "";
  Object.defineProperty(window.navigator, "clipboard", { configurable: true, value: { writeText: async (value) => { copiedPath = value; } } });
  window.document.querySelector("#copyPathButton").click();
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  assert.equal(copiedPath, "tone.mp3");
  assert.equal(window.document.querySelector("#toast").textContent, "File path copied");
  assert.equal(window.document.querySelector("#playButton").dataset.paused, "false");
  window.document.querySelector("#playButton").click();
  assert.equal(window.document.querySelector("#playButton").dataset.paused, "true");
  dom.window.close();
});

test("volume responds to hovering wheel input and media icon follows selected type", async () => {
  const dom = bootRenderer();
  const { window } = dom;
  const input = window.document.querySelector("#browserFileInput");
  const videoFile = new window.File(["video"], "clip.mp4", { type: "video/mp4" });
  Object.defineProperty(input, "files", { configurable: true, value: [videoFile] });
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  assert.equal(window.document.querySelector(".track-art").dataset.icon, "video");

  const volume = window.document.querySelector("#volumeControl");
  const wheel = new window.WheelEvent("wheel", { bubbles: true, cancelable: true, deltaY: -100 });
  volume.dispatchEvent(wheel);
  assert.equal(wheel.defaultPrevented, true);
  assert.equal(window.document.querySelector("#volumeLabel").textContent, "84%");
  assert.equal(window.document.querySelector("#volumeSlider").value, "84");
  dom.window.close();
});

test("seek thumbnail is isolated from captions and the custom speed menu updates playback", async () => {
  const dom = bootRenderer();
  const { document } = dom.window;
  const preview = document.querySelector("#seekPreviewSource");
  assert.ok(preview, "a separate, offscreen media source provides preview frames");
  assert.equal(preview.hidden, true);
  assert.equal(preview.hasAttribute("muted"), true);
  assert.equal(preview.querySelector("track"), null, "preview source must not attach subtitle tracks");
  assert.ok(document.querySelector("#seekPreviewCanvas"));
  assert.equal(document.querySelector("#annotationsButton"), null, "caption enhancement toggle is removed");
  assert.ok(document.querySelector("#subtitleButton"), "real subtitle-track controls remain available");

  const trigger = document.querySelector("#speedButton");
  const menu = document.querySelector("#speedMenu");
  trigger.click();
  assert.equal(menu.classList.contains("hidden"), false);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  document.querySelector('#speedMenu [data-speed="1.5"]').click();
  assert.equal(document.querySelector("#speedLabel").textContent, "1.5×");
  assert.equal(document.querySelector('#speedMenu [data-speed="1.5"]').getAttribute("aria-checked"), "true");
  assert.equal(menu.classList.contains("hidden"), true);
  assert.equal(document.querySelector("#videoPlayer").playbackRate, 1.5);
  dom.window.close();
});

test("only Light, Dark, and System themes are available and preferences persist", async () => {
  const dom = bootRenderer();
  const { document, localStorage } = dom.window;
  const cards = [...document.querySelectorAll("#themeGrid [data-theme-choice]")];
  assert.deepEqual(cards.map((card) => card.dataset.themeChoice), ["dark", "light", "system"]);
  document.querySelector('[data-theme-choice="system"]').click();
  assert.equal(document.querySelector('[data-theme-choice="system"]').getAttribute("aria-pressed"), "true");

  const motion = document.querySelector("#motionSwitch");
  assert.equal(motion.getAttribute("aria-checked"), "true");
  motion.click();
  assert.equal(motion.getAttribute("aria-checked"), "false");
  assert.equal(document.documentElement.classList.contains("motion-off"), true);
  const autoUpdate = document.querySelector("#autoUpdateSwitch");
  autoUpdate.click();
  assert.equal(autoUpdate.getAttribute("aria-checked"), "false");
  await new Promise((resolve) => dom.window.setTimeout(resolve, 220));
  const saved = JSON.parse(localStorage.getItem("lumen-state"));
  assert.equal(saved.theme, "system");
  assert.equal(saved.smoothAnimations, false);
  assert.equal(saved.autoUpdate, false);
  dom.window.close();
});

test("video zoom and split comparison controls are usable", async () => {
  const dom = bootRenderer();
  const { window } = dom;
  const files = [
    new window.File(["video one"], "one.mp4", { type: "video/mp4" }),
    new window.File(["video two"], "two.webm", { type: "video/webm" })
  ];
  const input = window.document.querySelector("#browserFileInput");
  Object.defineProperty(input, "files", { configurable: true, value: files });
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
  await new Promise((resolve) => window.setTimeout(resolve, 0));

  assert.equal(window.document.querySelector("#stageTools").classList.contains("hidden"), false);
  window.document.querySelector("#zoomInButton").click();
  assert.equal(window.document.querySelector("#zoomReadout").textContent, "125%");
  window.document.querySelector("#zoomResetButton").click();
  const video = window.document.querySelector("#videoPlayer");
  const stage = window.document.querySelector("#mediaStage");
  const pointer = (type, pointerId, clientX, clientY) => {
    const event = new window.Event(type, { bubbles: true, cancelable: true });
    Object.assign(event, { pointerId, pointerType: "touch", clientX, clientY, button: 0 });
    return event;
  };
  video.dispatchEvent(pointer("pointerdown", 1, 100, 100));
  video.dispatchEvent(pointer("pointerdown", 2, 200, 100));
  stage.dispatchEvent(pointer("pointermove", 2, 250, 100));
  assert.equal(window.document.querySelector("#zoomReadout").textContent, "150%");
  stage.dispatchEvent(pointer("pointerup", 1, 100, 100));
  stage.dispatchEvent(pointer("pointerup", 2, 250, 100));
  window.document.querySelector("#splitButton").click();
  const compareSelect = window.document.querySelector("#compareSelect");
  assert.equal(compareSelect.classList.contains("hidden"), false);
  compareSelect.value = "browser://two.webm";
  compareSelect.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(window.document.querySelector("#videoSplit").classList.contains("split-visible"), true);
  assert.equal(window.document.querySelector("#compareVideo").classList.contains("active"), true);
  dom.window.close();
});

test("navigation, search, settings, repeat, and language controls respond", async () => {
  const dom = bootRenderer({ library: ["/music/Blue.mp3", "/video/Night.mkv"] });
  const { document, Event, MouseEvent } = dom.window;

  document.querySelector('[data-page="library"]').click();
  assert.equal(document.querySelector("#pageHeading").textContent, "Library");
  assert.equal(document.querySelector("#libraryCount").textContent, "2 items");
  assert.equal(document.querySelector("#libraryList").classList.contains("library-poster"), true, "poster is the default layout");
  document.querySelector("#libraryListView").click();
  assert.equal(document.querySelector("#libraryList").classList.contains("library-grid"), false);
  document.querySelector("#libraryGridView").click();
  const sort = document.querySelector("#sortSelect");
  sort.value = "name-desc";
  sort.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(document.querySelector(".library-row-name").textContent, "Night");
  const typeFilter = document.querySelector("#typeFilter");
  typeFilter.value = "audio";
  typeFilter.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(document.querySelectorAll(".library-row").length, 1);
  const search = document.querySelector("#librarySearch");
  search.value = "blue";
  search.dispatchEvent(new Event("input", { bubbles: true }));
  assert.equal(document.querySelector("#libraryCount").textContent, "1 items · Audio");
  assert.equal(document.querySelectorAll(".library-row").length, 1);

  document.querySelector("#settingsButton").dispatchEvent(new MouseEvent("click", { bubbles: true }));
  assert.equal(document.querySelector("#settingsOverlay").classList.contains("hidden"), false);
  const language = document.querySelector("#languageSelect");
  language.value = "fr";
  language.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(document.querySelector("#pageHeading").textContent, "Bibliothèque");
  assert.equal(document.querySelector("#settingsTitle").textContent, "Paramètres");

  document.querySelector("#closeSettings").click();
  assert.equal(document.querySelector("#settingsOverlay").classList.contains("hidden"), true);
  assert.equal(document.querySelector("#settingsVolume"), null, "volume belongs in the player controls, not settings");
  assert.equal(document.querySelectorAll(".toggle-row").length, 0, "playback toggles belong in the player controls");
  document.querySelector(".library-remove").click();
  assert.equal(document.querySelector("#queueCount").textContent, "1");
  const savedState = JSON.parse(dom.window.localStorage.getItem("lumen-state"));
  assert.deepEqual(savedState.library, ["/video/Night.mkv"], "removal is written immediately");
  await new Promise((resolve) => dom.window.setTimeout(resolve, 220));
  const settledState = JSON.parse(dom.window.localStorage.getItem("lumen-state"));
  assert.deepEqual(settledState.library, ["/video/Night.mkv"]);
  assert.equal(settledState.libraryView, "grid");
  document.querySelector("#repeatButton").click();
  assert.equal(document.querySelector("#repeatButton").classList.contains("selected"), true);
  assert.equal(document.querySelector("#repeatOneBadge").classList.contains("hidden"), true);
  dom.window.close();
});

test("settings playback toggles mirror the player chips and persist", async () => {
  const dom = bootRenderer();
  const { document, localStorage } = dom.window;
  document.querySelector("#settingsButton").click();
  const boost = document.querySelector("#boostSwitch");
  assert.equal(boost.getAttribute("aria-checked"), "false");
  boost.click();
  assert.equal(boost.getAttribute("aria-checked"), "true");
  assert.equal(document.querySelector("#boostButton").classList.contains("active"), true);
  assert.equal(document.querySelector("#volumeSlider").max, "130");
  const annotations = document.querySelector("#annotationsSwitch");
  annotations.click();
  assert.equal(annotations.getAttribute("aria-checked"), "false");
  await new Promise((resolve) => dom.window.setTimeout(resolve, 220));
  const saved = JSON.parse(localStorage.getItem("lumen-state"));
  assert.equal(saved.volumeBoost, true);
  assert.equal(saved.annotations, false);
  dom.window.close();
});

test("library sorts by size and duration metadata", async () => {
  const dom = bootRenderer({
    library: ["/music/small.mp3", "/video/big.mp4", "/music/mid.mp3"],
    libraryMeta: {
      "/music/small.mp3": { size: 100, duration: 300 },
      "/video/big.mp4": { size: 9000, duration: 60 },
      "/music/mid.mp3": { size: 500, duration: 120 }
    }
  });
  const { document, Event } = dom.window;
  document.querySelector('[data-page="library"]').click();
  const sort = document.querySelector("#sortSelect");
  sort.value = "size-desc";
  sort.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(document.querySelector(".library-row-name").textContent, "big");
  sort.value = "duration-desc";
  sort.dispatchEvent(new Event("change", { bubbles: true }));
  assert.equal(document.querySelector(".library-row-name").textContent, "small");
  assert.match(document.querySelector(".library-kind").textContent, /5:00/);
  dom.window.close();
});

function pasteEvent(window, { text = "", uriList = "", files = [] } = {}) {
  const event = new window.Event("paste", { bubbles: true, cancelable: true });
  Object.defineProperty(event, "clipboardData", {
    value: { files, getData: (type) => (type === "text/uri-list" ? uriList : text) }
  });
  return event;
}
const tick = (window) => new Promise((resolve) => window.setTimeout(resolve, 30));

test("Ctrl+V paste imports stream links, file URLs, and quoted paths; junk is rejected", async () => {
  const dom = bootRenderer();
  const { window } = dom;
  const { document } = window;

  document.body.dispatchEvent(pasteEvent(window, { text: "just some copied words" }));
  await tick(window);
  assert.equal(document.querySelector("#queueCount").textContent, "0");
  assert.match(document.querySelector("#toast").textContent, /No supported media/);

  document.body.dispatchEvent(pasteEvent(window, { text: "https://example.com/radio/Morning%20Show.mp3?token=1" }));
  await tick(window);
  assert.equal(document.querySelector("#queueCount").textContent, "1");
  assert.equal(document.querySelector("#trackTitle").textContent, "Morning Show");
  assert.ok(document.querySelector(".queue-type.audio svg"), "audio stream gets a music icon in the queue");
  assert.ok(document.querySelector(".media-audio .library-type-icon svg"), "audio stream gets a music icon in the library");

  document.body.dispatchEvent(pasteEvent(window, {
    text: '"C:\\My Videos\\Holiday Clip.mp4"\nfile:///home/user/Music/Song%20One.flac'
  }));
  await tick(window);
  assert.equal(document.querySelector("#queueCount").textContent, "3");
  assert.ok(document.querySelector(".queue-type.video svg"), "video file gets a video icon in the queue");
  assert.ok(document.querySelector(".media-video .library-type-icon svg"), "video file gets a video icon in the library");
  assert.equal(document.querySelector(".track-art").dataset.icon, "video");

  // Paste inside the search box stays normal text paste.
  const search = document.querySelector("#librarySearch");
  const inSearch = pasteEvent(window, { text: "https://example.com/other.mp3" });
  search.dispatchEvent(inSearch);
  await tick(window);
  assert.equal(inSearch.defaultPrevented, false);
  assert.equal(document.querySelector("#queueCount").textContent, "3");
  dom.window.close();
});

test("drag and drop imports multiple files with music/video icons everywhere", async () => {
  const dom = bootRenderer();
  const { window } = dom;
  const { document } = window;
  const files = [
    new window.File(["a"], "Dropped Song.mp3", { type: "audio/mpeg" }),
    new window.File(["v"], "Dropped Clip.mp4", { type: "video/mp4" })
  ];
  const drop = new window.Event("drop", { bubbles: true, cancelable: true });
  Object.defineProperty(drop, "dataTransfer", { value: { files, getData: () => "" } });
  document.body.dispatchEvent(drop);
  await tick(window);
  assert.equal(document.querySelector("#queueCount").textContent, "2");
  assert.equal(document.querySelector("#dropOverlay").classList.contains("hidden"), true);
  assert.ok(document.querySelector(".queue-type.audio svg"));
  assert.ok(document.querySelector(".queue-type.video svg"));
  assert.ok(document.querySelector(".media-audio .library-type-icon svg"));
  assert.ok(document.querySelector(".media-video .library-type-icon svg"));
  assert.ok(document.querySelector(".media-audio .library-play-badge svg"), "play badge sits on the type tile");
  dom.window.close();
});

test("icon set is one consistent system with a real gear and player mark", () => {
  const dom = bootRenderer();
  const { document } = dom.window;
  const gear = document.querySelector("#settingsButton svg path");
  assert.ok(gear, "settings gear renders");
  assert.equal(gear.getAttribute("fill-rule"), "evenodd", "gear has a real center hole");
  const playerIcon = document.querySelector('[data-page="player"] .nav-icon svg');
  assert.ok(playerIcon.querySelector("rect"), "player nav icon is a screen, not a bare triangle");
  for (const node of document.querySelectorAll("[data-icon]")) {
    assert.ok(node.querySelector("svg"), `icon ${node.dataset.icon} renders an SVG`);
  }
  dom.window.close();
});

const LIB = ["/music/Alpha Song.mp3", "/video/Beta Clip.mp4", "/music/Gamma Tune.flac"];
const savedState = (extra = {}) => ({ language: "en", library: LIB, queue: LIB, ...extra });
const rightClick = (window, el) => el.dispatchEvent(new window.MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 40, clientY: 40 }));
const menuLabels = (document) => [...document.querySelectorAll("#contextMenu .context-item")].map((b) => b.textContent.trim());
const clickMenu = (document, label) => {
  const item = [...document.querySelectorAll("#contextMenu .context-item, .context-submenu .context-item")]
    .find((b) => b.textContent.includes(label));
  assert.ok(item, `menu item "${label}" exists (got: ${menuLabels(document).join(" | ")})`);
  item.click();
};
const waitPersist = (window) => new Promise((resolve) => window.setTimeout(resolve, 230));
const persisted = (window) => JSON.parse(window.localStorage.getItem("lumen-state") || "{}");

test("library layouts: Poster is the fresh default, all four switch and persist", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  assert.ok(document.querySelector("#libraryList").classList.contains("library-poster"), "poster default");
  assert.equal(document.querySelector("#libraryPosterView").getAttribute("aria-pressed"), "true");
  for (const [button, cls] of [["libraryGridView", "library-grid"], ["libraryListView", null], ["libraryCompactView", "library-compact"], ["libraryPosterView", "library-poster"]]) {
    document.querySelector(`#${button}`).click();
    await tick(window);
    if (cls) assert.ok(document.querySelector("#libraryList").classList.contains(cls), cls);
    assert.ok(document.querySelector(".media-audio .library-type-icon svg"), "music icon in every layout");
    assert.ok(document.querySelector(".media-video .library-type-icon svg"), "video icon in every layout");
  }
  document.querySelector("#libraryLayoutSelect").value = "compact";
  document.querySelector("#libraryLayoutSelect").dispatchEvent(new window.Event("change", { bubbles: true }));
  await waitPersist(window);
  assert.equal(persisted(window).libraryView, "compact", "layout persists");
  dom.window.close();
  // Existing saved view is respected, not forced to poster.
  const dom2 = bootRenderer(savedState({ libraryView: "list" }));
  await tick(dom2.window);
  assert.equal(dom2.window.document.querySelector("#libraryListView").getAttribute("aria-pressed"), "true");
  dom2.window.close();
});

test("right-click menus per surface are wired to real actions", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  // Library file item
  rightClick(window, document.querySelectorAll(".library-row")[1]);
  let labels = menuLabels(document).join(" | ");
  for (const expected of ["Play", "Play next", "Add to queue", "Show in folder", "Copy file path", "Copy title", "Remove from library"])
    assert.ok(labels.includes(expected), `library menu has ${expected}: ${labels}`);
  clickMenu(document, "Play next");
  await tick(window);
  assert.equal(document.querySelectorAll(".queue-item")[0].dataset.path, LIB[1], "play next puts item first in queue");
  // Queue item: move down + remove
  rightClick(window, document.querySelectorAll(".queue-item")[0]);
  labels = menuLabels(document).join(" | ");
  for (const expected of ["Play now", "Move down", "Remove from queue", "Copy file path"])
    assert.ok(labels.includes(expected), `queue menu has ${expected}: ${labels}`);
  clickMenu(document, "Move down");
  await tick(window);
  assert.notEqual(document.querySelectorAll(".queue-item")[0].dataset.path, LIB[1], "queue move down works");
  // Player menu
  rightClick(window, document.querySelector("#mediaStage"));
  labels = menuLabels(document).join(" | ");
  for (const expected of ["Play", "Fullscreen", "Snapshot frame", "Aspect ratio", "Set A point", "Split view"])
    assert.ok(labels.includes(expected), `player menu has ${expected}: ${labels}`);
  document.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
  assert.equal(document.querySelector("#contextMenu").classList.contains("hidden"), true, "Esc closes menu");
  // Background menu with layout/sort/filter submenus
  rightClick(window, document.querySelector("#libraryPage"));
  labels = menuLabels(document).join(" | ");
  for (const expected of ["Add files", "Add folder", "Open network stream", "Paste", "Recent media", "Sort by", "View", "Filter"])
    assert.ok(labels.includes(expected), `background menu has ${expected}: ${labels}`);
  clickMenu(document, "View");
  await tick(window);
  const sub = [...document.querySelectorAll(".context-submenu .context-item")].map((b) => b.textContent).join(" | ");
  for (const expected of ["Poster view", "Grid view", "List view", "Compact view"])
    assert.ok(sub.includes(expected), `view submenu has ${expected}: ${sub}`);
  clickMenu(document, "Compact view");
  await waitPersist(window);
  assert.equal(persisted(window).libraryView, "compact", "context menu layout choice persists");
  // Text input menu
  const search = document.querySelector("#librarySearch");
  search.value = "alpha"; search.setSelectionRange(0, 5);
  rightClick(window, search);
  labels = menuLabels(document).join(" | ");
  for (const expected of ["Cut", "Copy", "Paste", "Select all"])
    assert.ok(labels.includes(expected), `text menu has ${expected}: ${labels}`);
  dom.window.close();
});

test("stream item menu offers Copy link instead of file actions", async () => {
  const dom = bootRenderer({ language: "en", library: ["https://example.com/live.mp3"], queue: ["https://example.com/live.mp3"] });
  const { window } = dom; const { document } = window;
  await tick(window);
  rightClick(window, document.querySelector(".library-row"));
  const labels = menuLabels(document).join(" | ");
  assert.ok(labels.includes("Copy link"), labels);
  assert.ok(!labels.includes("Show in folder"), labels);
  dom.window.close();
});

test("UI size, EQ, aspect, delays, resume toggle persist from Settings", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  assert.equal(document.documentElement.dataset.uiSize, "small", "compact is the default size");
  document.querySelector('[data-ui-size="large"]').click();
  await waitPersist(window);
  assert.equal(document.documentElement.dataset.uiSize, "large");
  assert.equal(persisted(window).uiSize, "large");
  document.querySelector('[data-ui-size="small"]').click();
  const eq = document.querySelector("#eqSelect");
  eq.value = "bass"; eq.dispatchEvent(new window.Event("change", { bubbles: true }));
  const aspect = document.querySelector("#aspectSelect");
  aspect.value = "4:3"; aspect.dispatchEvent(new window.Event("change", { bubbles: true }));
  document.querySelector("#audioDelayPlus").click();
  document.querySelector("#audioDelayPlus").click();
  document.querySelector("#subtitleDelayMinus").click();
  document.querySelector("#resumeSwitch").click();
  await waitPersist(window);
  const saved = persisted(window);
  assert.equal(saved.eqPreset, "bass");
  assert.equal(saved.aspectRatio, "4:3");
  assert.equal(saved.audioDelay, 100);
  assert.equal(saved.subtitleDelay, -50);
  assert.equal(saved.resumePlayback, false);
  assert.equal(document.querySelector("#audioDelayValue").textContent, "100 ms");
  dom.window.close();
});

test("resume position saves past the threshold and clears near the start/end", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  document.querySelectorAll(".queue-item")[0].click();
  await tick(window);
  const audio = document.querySelector("#audioPlayer");
  Object.defineProperty(audio, "duration", { configurable: true, get: () => 100 });
  audio.currentTime = 42;
  document.querySelector("#playButton").click(); // pause -> save resume
  await waitPersist(window);
  assert.equal(persisted(window).resumePositions[LIB[0]].position, 42);
  document.querySelector("#playButton").click(); // play again
  await tick(window);
  audio.currentTime = 4;
  document.querySelector("#playButton").click(); // pause near start -> clear
  await waitPersist(window);
  assert.equal(persisted(window).resumePositions[LIB[0]], undefined);
  dom.window.close();
});

test("A-B loop sets A and B, loops back, and clears", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  document.querySelectorAll(".queue-item")[1].click(); // video
  await tick(window);
  const video = document.querySelector("#videoPlayer");
  Object.defineProperty(video, "duration", { configurable: true, get: () => 60 });
  video.currentTime = 5;
  document.querySelector("#abLoopButton").click();
  assert.ok(document.querySelector("#abLoopLabel").textContent.includes("A 0:05"));
  video.currentTime = 9;
  document.querySelector("#abLoopButton").click();
  assert.ok(document.querySelector("#abLoopLabel").textContent.includes("0:05–0:09"));
  video.currentTime = 9.4;
  video.dispatchEvent(new window.Event("timeupdate", { bubbles: true }));
  await tick(window);
  assert.ok(video.currentTime <= 5.2, `looped back to A, at ${video.currentTime}`);
  document.querySelector("#abLoopButton").click();
  assert.equal(document.querySelector("#abLoopLabel").textContent, "A-B loop");
  dom.window.close();
});

test("playlist .m3u save/load round-trips queue order including streams", async () => {
  const dom = bootRenderer(savedState({ library: [...LIB, "https://example.com/live.mp3"], queue: [...LIB, "https://example.com/live.mp3"] }));
  const { window } = dom; const { document } = window;
  await tick(window);
  let savedBlob = null;
  window.URL.createObjectURL = (blob) => { savedBlob = blob; return "blob:playlist"; };
  document.querySelector("#savePlaylistButton").click();
  await tick(window);
  assert.ok(savedBlob, "playlist blob created");
  const text = await new Promise((resolve) => {
    const reader = new window.FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsText(savedBlob);
  });
  assert.ok(text.startsWith("#EXTM3U"), text.slice(0, 40));
  assert.ok(text.includes(LIB[0]) && text.includes("https://example.com/live.mp3"), text);
  // Load it back in a fresh renderer: queue order and playback follow the file.
  const dom2 = bootRenderer({ language: "en", library: [], queue: [] });
  const doc2 = dom2.window.document;
  await tick(dom2.window);
  const input = doc2.querySelector("#playlistFileInput");
  const file = new dom2.window.File([text], "list.m3u", { type: "audio/x-mpegurl" });
  Object.defineProperty(input, "files", { configurable: true, value: [file] });
  input.dispatchEvent(new dom2.window.Event("change", { bubbles: true }));
  await new Promise((resolve) => dom2.window.setTimeout(resolve, 80));
  assert.equal(doc2.querySelector("#queueCount").textContent, "4");
  assert.equal(doc2.querySelectorAll(".queue-item")[0].dataset.path, LIB[0]);
  assert.equal(doc2.querySelector("#trackTitle").textContent, "Alpha Song");
  dom.window.close(); dom2.window.close();
});

test("updates section shows version, check button, auto toggle, honest hint", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  assert.equal(document.querySelector("#appVersion").textContent, "v1.9.0");
  assert.equal(document.querySelector("#checkUpdatesButton").textContent, "Check for updates");
  assert.ok(document.querySelector("#updateHint").textContent.includes("GitHub"));
  assert.ok(document.querySelector("#updateHint").textContent.includes("Linux"));
  assert.ok(document.querySelector("#updateHint").textContent.includes("silently"));
  assert.ok(document.querySelector("#updateProgress"), "download progress bar exists");
  assert.ok(document.querySelector(".sidebar #settingsButton"), "circular gear lives in the rail");
  const toggle = document.querySelector("#autoUpdateSwitch");
  const before = toggle.getAttribute("aria-checked");
  toggle.click();
  await waitPersist(window);
  assert.notEqual(toggle.getAttribute("aria-checked"), before);
  assert.equal(persisted(window).autoUpdate, toggle.getAttribute("aria-checked") === "true");
  dom.window.close();
});

test("recent media records plays and clears", async () => {
  const dom = bootRenderer(savedState());
  const { window } = dom; const { document } = window;
  await tick(window);
  document.querySelectorAll(".queue-item")[2].click();
  await waitPersist(window);
  assert.deepEqual(persisted(window).recent, [LIB[2]]);
  document.querySelector("#recentButton").click();
  await tick(window);
  assert.ok(menuLabels(document).join(" | ").includes("Gamma Tune"), menuLabels(document).join(" | "));
  clickMenu(document, "Clear recent");
  await waitPersist(window);
  assert.deepEqual(persisted(window).recent, []);
  dom.window.close();
});

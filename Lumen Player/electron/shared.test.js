const test = require("node:test");
const assert = require("node:assert/strict");
const {
  MEDIA_EXTENSIONS,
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
} = require("./shared");

test("media extensions classify audio and video reliably", () => {
  assert.equal(mediaKind("C:\\Media\\movie.MKV"), "video");
  assert.equal(mediaKind("/music/track.FLAC"), "audio");
  assert.equal(mediaKind("/docs/readme.txt"), "unknown");
  assert.equal(extensionOf("C:\\Media\\movie.MKV"), ".mkv");
  assert.ok(MEDIA_EXTENSIONS.has(".opus"));
});

test("browser playback is limited to formats supported by Chromium", () => {
  assert.equal(shouldUseBrowser("song.mp3", (_kind, ext) => ext === ".mp3"), true);
  assert.equal(shouldUseBrowser("movie.mkv", () => true), false);
  assert.equal(shouldUseBrowser("song.flac", () => ""), false);
});

test("updater assets match supported OS and architecture", () => {
  // Windows downloads the real NSIS installer for a silent /S install.
  assert.equal(assetForPlatform("win32", "x64"), "Lumen-Windows-x64.exe");
  assert.deepEqual(updatePlanForPlatform("win32", "x64"), { assetName: "Lumen-Windows-x64.exe", kind: "nsis-silent" });
  assert.deepEqual(windowsSilentInstallArgs(), ["/S", "--force-run"]);
  assert.equal(assetForPlatform("darwin", "arm64"), "Lumen-macOS-arm64.zip");
  assert.equal(assetForPlatform("darwin", "x64"), "Lumen-macOS-x64.zip");
  assert.equal(updatePlanForPlatform("darwin", "arm64").kind, "zip-swap");
  // Linux self-updates only as a running AppImage; deb stays manual.
  assert.equal(assetForPlatform("linux", "x64"), null);
  assert.equal(assetForPlatform("linux", "x64", {}), null);
  assert.deepEqual(
    updatePlanForPlatform("linux", "x64", { APPIMAGE: "/home/user/Lumen.AppImage" }),
    { assetName: "Lumen-Linux-x64.AppImage", kind: "appimage-replace" }
  );
  assert.equal(manualUpdateAsset("linux", "x64"), "Lumen-Linux-x64.AppImage");
  assert.equal(manualUpdateAsset("win32", "x64"), null);
});

test("update download size validation rejects partial or fake packages", () => {
  assert.equal(validateDownloadSize(91_000_000, 91_000_000).ok, true);
  assert.equal(validateDownloadSize(50_000_000, 91_000_000).ok, false);
  assert.equal(validateDownloadSize(512, 0).ok, false);
  assert.equal(validateDownloadSize(91_000_000, 0).ok, true);
});

test("semantic version comparisons handle stable and pre-release tags", () => {
  assert.deepEqual(parseVersion("v1.2.3"), { parts: [1, 2, 3], prerelease: "" });
  assert.equal(isNewerVersion("1.10.0", "1.9.9"), true);
  assert.equal(isNewerVersion("1.2.3", "1.2.3-rc.1"), true);
  assert.equal(isNewerVersion("1.2.3-beta.2", "1.2.3-beta.10"), false);
  assert.equal(isNewerVersion("bad", "1.2.3"), false);
});

test("library filtering uses visible names and paths", () => {
  const library = [
    { path: "/music/blue.mp3", name: "Blue" },
    { path: "/video/night.mkv", name: "Night" }
  ];
  assert.equal(filterLibrary(library, "BLU").length, 1);
  assert.equal(filterLibrary(library, "video").length, 1);
  assert.equal(filterLibrary(library, "").length, 2);
});

test("library sorting covers name, type, size, duration, modified, recent", () => {
  const items = [
    { name: "Beta", kind: "audio", index: 0, size: 300, duration: 60, modified: 100 },
    { name: "alpha", kind: "video", index: 1, size: 900, duration: 30, modified: 300 },
    { name: "Gamma", kind: "audio", index: 2, size: 0, duration: 0, modified: 200 }
  ];
  const names = (order) => sortLibrary(items, order).map((i) => i.name);
  assert.deepEqual(names("recent"), ["Gamma", "alpha", "Beta"]);
  assert.deepEqual(names("name-asc"), ["alpha", "Beta", "Gamma"]);
  assert.deepEqual(names("name-desc"), ["Gamma", "Beta", "alpha"]);
  assert.deepEqual(names("type"), ["Beta", "Gamma", "alpha"]);
  assert.deepEqual(names("size-desc"), ["alpha", "Beta", "Gamma"]);
  assert.deepEqual(names("size-asc"), ["Beta", "alpha", "Gamma"]);
  assert.deepEqual(names("duration-desc"), ["Beta", "alpha", "Gamma"]);
  assert.deepEqual(names("modified-desc"), ["alpha", "Gamma", "Beta"]);
  assert.deepEqual(names("bogus"), ["Gamma", "alpha", "Beta"]);
});

test("queue navigation wraps and shuffle never repeats the current track", () => {
  assert.equal(nextQueueIndex({ length: 3, current: 2, direction: 1 }), 0);
  assert.equal(nextQueueIndex({ length: 3, current: 0, direction: -1 }), 2);
  assert.equal(nextQueueIndex({ length: 3, current: -1, direction: 1 }), 0);
  assert.equal(nextQueueIndex({ length: 0, current: -1 }), -1);
  for (let i = 0; i < 50; i++) {
    const next = nextQueueIndex({ length: 4, current: 1, shuffle: true, random: () => 0.3 });
    assert.notEqual(next, 1);
  }
});

test("file URLs handle Windows, UNC, and POSIX paths with spaces", () => {
  assert.equal(fileUrlForPath("C:\\Users\\Ha\\My Song #1.mp3"), "file:///C:/Users/Ha/My%20Song%20%231.mp3");
  assert.equal(fileUrlForPath("\\\\server\\share\\a b.mkv"), "file://server/share/a%20b.mkv");
  assert.equal(fileUrlForPath("/home/ha/My Song.mp3"), "file:///home/ha/My%20Song.mp3");
});

test("command-line media paths are picked out for file associations", () => {
  assert.deepEqual(
    mediaPathsFromArgv(["Lumen.exe", "--flag", "C:\\a\\b.mkv", "C:\\a\\c.txt"], true),
    ["C:\\a\\b.mkv"]
  );
  assert.deepEqual(
    mediaPathsFromArgv(["electron", ".", "/music/song.flac"], false),
    ["/music/song.flac"]
  );
  assert.equal(isMediaPath("/x/y.MP4"), true);
  assert.equal(isMediaPath("/x/.hidden"), false);
});

test("update download URLs must match the official release asset", () => {
  const good = "https://github.com/Makerxm800/Lumen/releases/download/v1.9.0/Lumen-Windows-x64.exe";
  assert.equal(isValidUpdateDownloadUrl(good, "Lumen-Windows-x64.exe"), true);
  assert.equal(isValidUpdateDownloadUrl(good, "Lumen-macOS-arm64.zip"), false);
  assert.equal(isValidUpdateDownloadUrl(good.replace("github.com", "evil.example"), "Lumen-Windows-x64.exe"), false);
  assert.equal(isValidUpdateDownloadUrl("http://github.com/Makerxm800/Lumen/releases/download/v1.9.0/Lumen-Windows-x64.exe", "Lumen-Windows-x64.exe"), false);
  assert.equal(isValidUpdateDownloadUrl("not a url", "Lumen-Windows-x64.exe"), false);
});

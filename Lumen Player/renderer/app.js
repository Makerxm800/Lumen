const API = window.lumen || null;
const IS_ELECTRON = Boolean(API);
const IS_MAC_PLATFORM = /Mac|iPhone|iPad/i.test(window.navigator.platform || "");
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const DEFAULTS = { language: "system", library: [], librarySort: "recent", libraryView: "poster", volume: 80, lastVolume: 80, speed: 1, repeat: 0, shuffle: false, ambient: true, volumeBoost: false, stableVolume: false, annotations: true, theme: "dark", smoothAnimations: true, autoUpdate: true, libraryMeta: {}, uiSize: "small", resumePlayback: true, resumePositions: {}, recent: [], eqPreset: "flat", audioDelay: 0, subtitleDelay: 0, aspectRatio: "auto", queue: [] };
const ICONS = {
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M9.2 6.1v11.8c0 .85.95 1.37 1.68.92l8.4-5.9a1.12 1.12 0 0 0 0-1.84l-8.4-5.9c-.73-.45-1.68.07-1.68.92Z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="6.2" y="5" width="4.3" height="14" rx="1.4"/><rect x="13.5" y="5" width="4.3" height="14" rx="1.4"/></svg>',
  previous: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="4.6" y="5" width="3" height="14" rx="1.2"/><path d="M19.6 6.4v11.2c0 .85-.95 1.37-1.68.92l-7.7-5.6a1.12 1.12 0 0 1 0-1.84l7.7-5.6c.73-.45 1.68.07 1.68.92Z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="16.4" y="5" width="3" height="14" rx="1.2"/><path d="M4.4 6.4v11.2c0 .85.95 1.37 1.68.92l7.7-5.6a1.12 1.12 0 0 0 0-1.84l-7.7-5.6c-.73-.45-1.68.07-1.68.92Z"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6.5h3.2c4.6 0 5.9 11 10.6 11H21"/><path d="m17.8 14.2 3.2 3.3-3.2 3.3"/><path d="M3 17.5h3.2c1.5 0 2.6-1.2 3.6-2.9"/><path d="M13.4 9.4c1-1.7 2.1-2.9 3.6-2.9H21"/><path d="m17.8 3.2 3.2 3.3-3.2 3.3"/></svg>',
  repeat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.5 3.5 21 7l-3.5 3.5"/><path d="M3.5 11V9.5A2.5 2.5 0 0 1 6 7h15"/><path d="M6.5 20.5 3 17l3.5-3.5"/><path d="M20.5 13v1.5a2.5 2.5 0 0 1-2.5 2.5H3"/></svg>',
  settings: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round" fill-rule="evenodd" d="M9.79 4.31L10.23 1.95L13.77 1.95L14.21 4.31L15.88 5L17.85 3.64L20.36 6.15L19 8.12L19.69 9.79L22.05 10.23L22.05 13.77L19.69 14.21L19 15.88L20.36 17.85L17.85 20.36L15.88 19L14.21 19.69L13.77 22.05L10.23 22.05L9.79 19.69L8.12 19L6.15 20.36L3.64 17.85L5 15.88L4.31 14.21L1.95 13.77L1.95 10.23L4.31 9.79L5 8.12L3.64 6.15L6.15 3.64L8.12 5ZM12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6Z"/></svg>',
  player: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4.5" width="18" height="13" rx="3"/><path d="M10.2 8.2v5.6c0 .7.78 1.13 1.38.76l4-2.8a.92.92 0 0 0 0-1.52l-4-2.8c-.6-.37-1.38.06-1.38.76Z" fill="currentColor" stroke="none"/><path d="M8.5 21h7M12 17.5V21"/></svg>',
  library: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.5 3.8h10A2.7 2.7 0 0 1 21.2 6.5v10"/><path d="M5.8 7.2h10A2.7 2.7 0 0 1 18.5 9.9v7.6a2.7 2.7 0 0 1-2.7 2.7h-10A2.7 2.7 0 0 1 3.1 17.5V9.9a2.7 2.7 0 0 1 2.7-2.7Z"/><path d="M10 11.6v4.8c0 .62.7 1 1.22.67l3.4-2.4a.82.82 0 0 0 0-1.34l-3.4-2.4c-.52-.33-1.22.05-1.22.67Z" fill="currentColor" stroke="none"/></svg>',
  disc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="12" cy="12" r=".6" fill="currentColor" stroke="none"/><path d="M6.2 8.2a7 7 0 0 1 3-2.4"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M9.8 18.1V4.9c0-.6.45-1.12 1.05-1.2l7.6-1.1c.7-.1 1.35.45 1.35 1.16v11.9c0 1.55-1.4 2.8-3.13 2.8s-3.13-1.25-3.13-2.8 1.4-2.8 3.13-2.8c.32 0 .63.04.93.13V6.9l-5.8.84v10.36c0 1.55-1.4 2.8-3.13 2.8S5.54 19.65 5.54 18.1s1.4-2.8 3.13-2.8c.32 0 .63.04.93.13Z"/></svg>',
  audio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10v4M8 7.5v9M12 4.5v15M16 8v8M20 10.5v3"/></svg>',
  video: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2.8" y="5" width="13.4" height="14" rx="3"/><path d="m16.2 10.2 4.4-2.6a.9.9 0 0 1 1.36.77v7.26a.9.9 0 0 1-1.36.77l-4.4-2.6Z" fill="currentColor" stroke="none"/><path d="M8.3 9.4v5.2c0 .68.76 1.1 1.35.74l3.7-2.6a.9.9 0 0 0 0-1.48l-3.7-2.6c-.59-.36-1.35.06-1.35.74Z" fill="currentColor" stroke="none"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="4" width="17" height="16" rx="2.6"/><path d="M7.5 4v16M16.5 4v16M3.5 8.5h4M3.5 15.5h4M16.5 8.5h4M16.5 15.5h4"/></svg>',
  queue: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 6h13M4 12h13M4 18h8"/><path d="m17.5 15.8 4 2.7-4 2.7Z" fill="currentColor" stroke="none"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9.8v4.4h3.6L13 18.6V5.4L7.6 9.8Z" fill="currentColor" stroke="none"/><path d="M16.2 9.4a3.8 3.8 0 0 1 0 5.2M18.8 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9.8v4.4h3.6L13 18.6V5.4L7.6 9.8Z" fill="currentColor" stroke="none"/><path d="m16.5 9.8 4.6 4.4M21.1 9.8l-4.6 4.4"/></svg>',
  fullscreen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M8.5 3.8H5.6a1.8 1.8 0 0 0-1.8 1.8v2.9M15.5 3.8h2.9a1.8 1.8 0 0 1 1.8 1.8v2.9M20.2 15.5v2.9a1.8 1.8 0 0 1-1.8 1.8h-2.9M8.5 20.2H5.6a1.8 1.8 0 0 1-1.8-1.8v-2.9"/></svg>',
  pip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5" width="18" height="14" rx="2.6"/><rect x="12.2" y="12.2" width="6.6" height="4.6" rx="1.1" fill="currentColor" stroke="none"/></svg>',
  split: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4.5" width="18" height="15" rx="2.6"/><path d="M12 4.5v15"/><path d="M6.8 9.4 9.4 12l-2.6 2.6M17.2 9.4 14.6 12l2.6 2.6"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12h14"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6.2 6.2 11.6 11.6M17.8 6.2 6.2 17.8"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m5 12.6 4.4 4.4L19 7.4"/></svg>',
  chevron: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6.5 9.5 5.5 5.5 5.5-5.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 12h14M13.5 6l6 6-6 6"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="10.8" cy="10.8" r="6.4"/><path d="m15.6 15.6 4.9 4.9"/></svg>',
  sort: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 4.5v13M4.2 14.7 7 17.5l2.8-2.8M17 19.5v-13M14.2 9.3 17 6.5l2.8 2.8"/></svg>',
  grid: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9.5 6H20M9.5 12H20M9.5 18H20"/><circle cx="5" cy="6" r="1.35" fill="currentColor" stroke="none"/><circle cx="5" cy="12" r="1.35" fill="currentColor" stroke="none"/><circle cx="5" cy="18" r="1.35" fill="currentColor" stroke="none"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.2 7.8A2.6 2.6 0 0 1 5.8 5.2h3.9l2.1 2.3h6.4a2.6 2.6 0 0 1 2.6 2.6v7.1a2.6 2.6 0 0 1-2.6 2.6H5.8a2.6 2.6 0 0 1-2.6-2.6Z"/><path d="M3.2 10.6h17.6"/></svg>',
  folderPlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.2 7.8A2.6 2.6 0 0 1 5.8 5.2h3.9l2.1 2.3h6.4a2.6 2.6 0 0 1 2.6 2.6v7.1a2.6 2.6 0 0 1-2.6 2.6H5.8a2.6 2.6 0 0 1-2.6-2.6Z"/><path d="M12 11.2v5.2M9.4 13.8h5.2"/></svg>',
  filePlus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 3.5h7.5L19 9v11a1.8 1.8 0 0 1-1.8 1.8H6A1.8 1.8 0 0 1 4.2 20V5.3A1.8 1.8 0 0 1 6 3.5Z"/><path d="M13.2 3.7v5.6h5.5M12 12v6M9 15h6"/></svg>',
  reveal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.2 7.8A2.6 2.6 0 0 1 5.8 5.2h3.9l2.1 2.3h6.4a2.6 2.6 0 0 1 2.6 2.6v7.1a2.6 2.6 0 0 1-2.6 2.6H5.8a2.6 2.6 0 0 1-2.6-2.6Z"/><path d="m9.8 16.2 4.8-4.8M11.2 11.4h3.4v3.4"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="9" y="9" width="11.5" height="11.5" rx="2.2"/><path d="M15.5 9V5.6A2.1 2.1 0 0 0 13.4 3.5H5.6A2.1 2.1 0 0 0 3.5 5.6v7.8a2.1 2.1 0 0 0 2.1 2.1H9"/></svg>',
  ambient: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.4"/><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7"/></svg>',
  boost: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9.8v4.4h3.4L12.6 18.4V5.6L7.4 9.8Z" fill="currentColor" stroke="none"/><path d="M15.8 15.6a4.6 4.6 0 0 0 0-7.2M18.6 18.2a8.2 8.2 0 0 0 0-12.4"/><path d="M17.4 3.6v3M15.9 5.1h3"/></svg>',
  level: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 5v14M12 5v14M19 5v14"/><circle cx="5" cy="15" r="2.3" fill="currentColor" stroke="none"/><circle cx="12" cy="9" r="2.3" fill="currentColor" stroke="none"/><circle cx="19" cy="13" r="2.3" fill="currentColor" stroke="none"/></svg>',
  captions: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="5.2" width="18" height="13.6" rx="3"/><path d="M10.6 10.1H8.4a2.1 2.1 0 0 0 0 4.2h2.2M16.8 10.1h-2.2a2.1 2.1 0 0 0 0 4.2h2.2"/></svg>',
  palette: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.3 0 1.9-.9 1.9-1.8 0-.8-.6-1.3-.6-2.1 0-.9.8-1.6 1.9-1.6H17a4 4 0 0 0 4-4c0-4.1-4-7.5-9-7.5Z"/><circle cx="7.6" cy="10" r="1.25" fill="currentColor" stroke="none"/><circle cx="11" cy="7.2" r="1.25" fill="currentColor" stroke="none"/><circle cx="15.4" cy="9" r="1.25" fill="currentColor" stroke="none"/></svg>',
  moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M19.5 14.8A8.2 8.2 0 1 1 9.2 4.5a6.6 6.6 0 0 0 10.3 10.3Z"/></svg>',
  sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.5M12 18.7v2.5M2.8 12h2.5M18.7 12h2.5M5.2 5.2l1.8 1.8M17 17l1.8 1.8M18.8 5.2 17 7M7 17l-1.8 1.8"/></svg>',
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4.5" width="18" height="12.5" rx="2.4"/><path d="M8.5 20.5h7M12 17v3.5"/></svg>',
  motion: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3.5 8h9.2a2.6 2.6 0 1 0-2.6-2.6M2.8 12.5h13.7a2.6 2.6 0 1 1-2.6 2.6M4.5 17h6.5"/></svg>',
  sliders: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 7h9M17.5 7H20M4.5 17h3M11.5 17H20"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="9.5" cy="17" r="2.4"/></svg>',
  globe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6"/><path d="M3.4 12h17.2M12 3.4c2.4 2.4 3.6 5.3 3.6 8.6s-1.2 6.2-3.6 8.6c-2.4-2.4-3.6-5.3-3.6-8.6S9.6 5.8 12 3.4Z"/></svg>',
  update: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20.4 3.6v4.6h-4.6"/></svg>',
  download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 4v10.5M7.8 10.8 12 15l4.2-4.2M4.5 19.5h15"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="8.6"/><path d="M12 11v5.2"/><circle cx="12" cy="7.8" r="1.25" fill="currentColor" stroke="none"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 3.2 19 6v5.2c0 4.4-2.9 7.9-7 9.6-4.1-1.7-7-5.2-7-9.6V6Z"/><path d="m9.2 11.8 2 2 3.8-4"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3.4"/><path d="M12 3.2v2.4M12 18.4v2.4M3.2 12h2.4M18.4 12h2.4M5.8 5.8l1.7 1.7M16.5 16.5l1.7 1.7M18.2 5.8l-1.7 1.7M7.5 16.5l-1.7 1.7"/></svg>',
  activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 12h4l2.5-6 4 12 2.5-6H21"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="5" y="10.5" width="14" height="9.5" rx="2.4"/><path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7"/><circle cx="12" cy="15.2" r="1.5" fill="currentColor" stroke="none"/></svg>',
  poster: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="4" y="3.5" width="16" height="17" rx="2.6"/><path d="m7.5 16.5 3.2-3.4 2.4 2.2 2-1.9 1.9 1.8"/><circle cx="9" cy="8.2" r="1.5" fill="currentColor" stroke="none"/></svg>',
  compact: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9.5 5.5H20M9.5 9.8H20M9.5 14.2H20M9.5 18.5H20"/><circle cx="5" cy="5.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="9.8" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="14.2" r="1.2" fill="currentColor" stroke="none"/><circle cx="5" cy="18.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
  camera: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6h1.2l1.6-2.2h5.4L16.3 6h1.2A2.5 2.5 0 0 1 20 8.5v8A2.5 2.5 0 0 1 17.5 19h-11A2.5 2.5 0 0 1 4 16.5Z"/><circle cx="12" cy="12.8" r="3.4"/></svg>',
  abLoop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M17.5 3.5 21 7l-3.5 3.5"/><path d="M3.5 11V9.5A2.5 2.5 0 0 1 6 7h15"/><path d="M6.5 20.5 3 17l3.5-3.5"/><path d="M20.5 13v1.5a2.5 2.5 0 0 1-2.5 2.5H3"/><path d="M9.5 15.5v-7M9.5 12h3M12.5 15.5v-7" stroke-width="1.6"/></svg>',
  aspect: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="6" width="18" height="12" rx="2.4"/><path d="M3 10h18M3 14h18" opacity=".55"/></svg>',
  history: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.2 12a7.8 7.8 0 1 1 2.3 5.5"/><path d="M4 18.5v-4.2h4.2M12 8v4.4l3 1.8"/></svg>',
  stream: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none"/><path d="M8.6 15.4a4.8 4.8 0 0 1 0-6.8M15.4 8.6a4.8 4.8 0 0 1 0 6.8M6 18a8.5 8.5 0 0 1 0-12M18 6a8.5 8.5 0 0 1 0 12"/></svg>',
  textSize: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 18 9 6l5 12M5.8 14h6.4M16.5 18l2.7-6.5L22 18M17.6 15.8h3.2"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4.5 6.5h15M9.5 6V4.8A1.3 1.3 0 0 1 10.8 3.5h2.4a1.3 1.3 0 0 1 1.3 1.3V6M6.5 6.5l.8 12A2 2 0 0 0 9.3 20.4h5.4a2 2 0 0 0 2-1.9l.8-12M10 10.5v6M14 10.5v6"/></svg>',
  up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 14.5 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m6 9.5 6 6 6-6"/></svg>',
  wave: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 5v14M12 5v14M19 5v14"/><circle cx="5" cy="15" r="2.3" fill="currentColor" stroke="none"/><circle cx="12" cy="9" r="2.3" fill="currentColor" stroke="none"/><circle cx="19" cy="13" r="2.3" fill="currentColor" stroke="none"/></svg>'
};
const FR = {
  "Now Playing": "En lecture", Player: "Lecteur", Library: "Bibliothèque", Settings: "Paramètres", "PLAY QUEUE": "FILE DE LECTURE",
  "Ready when you are": "À vous de choisir", "Add media": "Ajouter des médias", "Open a media file to begin": "Ouvrez un fichier média pour commencer",
  "Nothing playing": "Rien en lecture", "Your music and videos, in one place": "Vos musiques et vidéos, au même endroit",
  "Search your library": "Rechercher dans la bibliothèque", "Add files": "Ajouter des fichiers", "Add folder": "Ajouter un dossier",
  Preferences: "Préférences", Playback: "Lecture", "Default volume": "Volume par défaut", "Repeat queue": "Répéter la file",
  Shuffle: "Aléatoire", "Ambient visuals": "Visuels ambiants", "Volume boost": "Amplification du volume", "Stable volume": "Volume régulier",
  "Subtitles and annotations": "Sous-titres et annotations", "Software updates": "Mises à jour", "Check again": "Vérifier à nouveau",
  "Check for updates": "Vérifier les mises à jour", "Download update": "Télécharger la mise à jour", "Show download": "Afficher le fichier",
  Done: "Terminé", "items in your library": "éléments dans la bibliothèque", "Your queue is empty": "Votre file est vide",
  "Add a few files and they’ll show up here.": "Ajoutez des fichiers pour les voir ici.", "Toggle video fullscreen": "Plein écran vidéo",
  "Video is playing in Lumen": "La vidéo est en lecture dans Lumen", "This format is using the full mpv playback engine.": "Ce format utilise le moteur mpv.",
  "Playback speed": "Vitesse de lecture", "Nothing here yet": "Rien pour le moment", "Update available": "Mise à jour disponible",
  "You have the latest version": "Vous avez la dernière version", "Checking for updates…": "Recherche des mises à jour…",
  "Update downloaded and verified. Install it silently and relaunch Lumen.": "Mise à jour téléchargée et vérifiée. Installez-la en silence et relancez Lumen.", "Install now & relaunch": "Installer et relancer", "Installing silently… Lumen will relaunch.": "Installation silencieuse… Lumen va se relancer.",
  "Automatic updates": "Mises à jour automatiques", "Check automatically, download the new installer, then install silently and relaunch when you confirm — or when you quit.": "Vérifier automatiquement, télécharger le nouvel installateur, puis installer en silence et relancer quand vous confirmez — ou à la fermeture.",
  "Update ready": "Mise à jour prête", "Downloading update…": "Téléchargement de la mise à jour…",
  Appearance: "Apparence", Theme: "Thème", Motion: "Animations", General: "Général", "Smooth animations": "Animations fluides",
  "Hover, click and slide effects. Turn off for a calmer, faster feel.": "Effets au survol, au clic et au déplacement. Désactivez-les pour une interface plus calme.",
  Administrator: "Administrateur", "Start as administrator": "Démarrer en tant qu’administrateur", "Windows only · restarts the app with elevated access.": "Windows uniquement · redémarre l’application avec des droits élevés.",
  "Running as administrator": "Exécution en tant qu’administrateur", "Restarting with administrator access…": "Redémarrage avec les droits administrateur…",
  Dark: "Sombre", Light: "Clair", System: "Système",
  "UP NEXT": "À SUIVRE", "Play queue": "File de lecture", "Your library": "Votre bibliothèque",
  "Choose something from your library to begin": "Choisissez un élément de votre bibliothèque pour commencer",
  "Browse library": "Parcourir la bibliothèque", "Open library ": "Ouvrir la bibliothèque ",
  "Your music and videos, together": "Vos musiques et vidéos, ensemble",
  "items": "éléments", "Audio": "Audio", "Video": "Vidéo", "All media": "Tous les médias",
  "Recently added": "Ajouts récents", "Name A–Z": "Nom A–Z", "Name Z–A": "Nom Z–A", "Media type": "Type de média",
  "Largest first": "Plus grands d’abord", "Smallest first": "Plus petits d’abord",
  "Longest first": "Plus longs d’abord", "Recently modified": "Modifiés récemment",
  "No media found": "Aucun média trouvé", "Try another search or media filter.": "Essayez une autre recherche ou un autre filtre.",
  "Your library is ready": "Votre bibliothèque est prête",
  "Add media files or scan a folder to build your collection.": "Ajoutez des fichiers ou analysez un dossier pour créer votre collection.",
  "Play": "Lire", "Remove": "Retirer", "Remove from library": "Retirer de la bibliothèque",
  "Show in folder": "Afficher dans le dossier", "Playback": "Lecture",
  "Ambient visuals": "Visuels ambiants", "Animated artwork while audio plays.": "Illustration animée pendant la lecture audio.",
  "Volume boost": "Amplification du volume", "Allow volume above 100%, up to 130%.": "Autoriser un volume supérieur à 100 %, jusqu’à 130 %.",
  "Stable volume": "Volume régulier", "Reduce loudness jumps between quiet and loud parts.": "Réduire les écarts entre passages calmes et forts.",
  "Show subtitle tracks when the file provides them.": "Afficher les pistes de sous-titres quand le fichier en fournit.",
  "Drag & drop files, or press Ctrl+V to paste media or a stream link": "Glissez-déposez des fichiers, ou appuyez sur Ctrl+V pour coller un média ou un lien de flux",
  "Add media files, scan a folder, drag & drop, or paste with Ctrl+V.": "Ajoutez des fichiers, analysez un dossier, glissez-déposez ou collez avec Ctrl+V.",
  "No supported media in what you pasted.": "Aucun média pris en charge dans ce que vous avez collé.",
  "That stream could not be played.": "Ce flux n’a pas pu être lu.",
  "Choose a look that feels right. Your theme is saved automatically.": "Choisissez l’apparence qui vous convient. Elle est enregistrée automatiquement.",
  "Low-glare charcoal": "Charbon doux pour les yeux", "Bright and clear": "Lumineux et clair",
  "Follow device appearance": "Suivre l’apparence de l’appareil",
  "Language": "Langue", "Choose the interface language.": "Choisissez la langue de l’interface.",
  "Real installer, silent install, automatic relaunch.": "Installateur réel, installation silencieuse, relance automatique.",
  "Open release page": "Ouvrir la page de publication",
  "Drop media to add it": "Déposez vos médias pour les ajouter",
  "Files and folders are added to your library.": "Les fichiers et dossiers sont ajoutés à votre bibliothèque.",
  "Showing the first": "Affichage des", "of": "sur", "search to narrow the list": "recherchez pour filtrer la liste",
  "Automatic updates are off. Use Check for updates any time.": "Les mises à jour automatiques sont désactivées. Vérifiez quand vous voulez.",
  "Checks GitHub for the latest Lumen release and downloads the right installer for this computer. On Windows it installs silently (no wizard) and relaunches Lumen; on macOS the new app replaces this one and reopens; on Linux the AppImage replaces itself and relaunches, while a deb install is updated through the release page.": "Vérifie la dernière publication Lumen sur GitHub et télécharge le bon installateur pour cet ordinateur. Sous Windows, l’installation est silencieuse (sans assistant) et relance Lumen ; sous macOS, la nouvelle application remplace celle-ci et se rouvre ; sous Linux, l’AppImage se remplace et se relance, tandis qu’une installation deb se met à jour via la page de publication.",
  "Play next": "Lire ensuite", "Add to queue": "Ajouter à la file", "Remove from queue": "Retirer de la file",
  "Play now": "Lire maintenant", "Move up": "Monter", "Move down": "Descendre",
  "Copy file path": "Copier le chemin", "Copy title": "Copier le titre", "Copy link": "Copier le lien",
  "Pause": "Pause", "Fullscreen": "Plein écran", "Picture in picture": "Image dans l’image",
  "Audio tracks": "Pistes audio", "Subtitles": "Sous-titres", "Snapshot frame": "Capturer l’image",
  "Aspect ratio": "Format d’image", "Zoom reset": "Réinitialiser le zoom", "Split view": "Vue partagée",
  "Open network stream": "Ouvrir un flux réseau", "Paste": "Coller", "Sort by": "Trier par",
  "Grid view": "Vue grille", "List view": "Vue liste", "Poster view": "Vue affiches", "Compact view": "Vue compacte", "Poster": "Affiches", "Grid": "Grille", "List": "Liste", "Compact": "Compacte", "Library layout": "Disposition de la bibliothèque", "Poster is the default. Pick the look you like.": "Affiches par défaut. Choisissez le style que vous aimez.", "Filter": "Filtrer", "Recent media": "Médias récents",
  "Clear recent": "Effacer les récents", "No recent media": "Aucun média récent",
  "Save playlist": "Enregistrer la playlist", "Load playlist": "Charger une playlist", "Playlist": "Playlist",
  "Cut": "Couper", "Copy": "Copier", "Select all": "Tout sélectionner",
  "Interface & text size": "Taille de l’interface et du texte",
  "Make the whole app smaller or larger. Applies right away.": "Rendez toute l’application plus petite ou plus grande. Appliqué immédiatement.",
  "Small": "Petite", "Normal": "Normale", "Large": "Grande",
  "Resume where you left off": "Reprendre où vous vous étiez arrêté",
  "Continue each file from its last position.": "Continuez chaque fichier à sa dernière position.",
  "Equalizer": "Égaliseur", "Sound preset for inline playback.": "Préréglage sonore pour la lecture intégrée.",
  "Flat": "Plat", "Bass boost": "Basses renforcées", "Vocal": "Voix", "Treble": "Aigus", "Night": "Nuit",
  "How video fills the player.": "Comment la vidéo remplit le lecteur.", "Auto": "Auto", "Fill": "Remplir",
  "Audio delay": "Retard audio", "Shift sound earlier or later, in milliseconds.": "Avancez ou retardez le son, en millisecondes.",
  "Subtitle delay": "Retard des sous-titres", "Shift subtitles earlier or later, in milliseconds.": "Avancez ou retardez les sous-titres, en millisecondes.",
  "Recently played items, shown in the library and right-click menu.": "Éléments lus récemment, affichés dans la bibliothèque et le menu contextuel.",
  "Save the queue as an .m3u file, or load one.": "Enregistrez la file en fichier .m3u, ou chargez-en un.",
  "Clear": "Effacer", "Save": "Enregistrer", "Load": "Charger", "Recent": "Récents", "Stream": "Flux",
  "Open stream": "Ouvrir un flux", "Play stream": "Lire le flux", "Cancel": "Annuler",
  "Paste an http(s) media or stream link. It is added to your library and starts playing.": "Collez un lien média ou flux http(s). Il est ajouté à votre bibliothèque et démarre.",
  "A-B loop": "Boucle A-B", "Set A point": "Définir le point A", "Set B point": "Définir le point B", "Clear A-B loop": "Effacer la boucle A-B",
  "Snapshot": "Capture", "Close settings": "Fermer les paramètres", "Settings": "Paramètres",
  "Theme": "Thème", "Interface size": "Taille de l’interface",
  "Snapshot saved": "Capture enregistrée", "Playlist saved": "Playlist enregistrée", "Playlist loaded": "Playlist chargée",
  "Enter a valid http(s) stream link.": "Entrez un lien de flux http(s) valide.",
  "Right-click for more": "Clic droit pour plus d’options",
  "Next": "Suivant", "Previous": "Précédent", "View": "Affichage", "Aspect": "Format",
  "Link copied": "Lien copié", "Title copied": "Titre copié", "File path copied": "Chemin copié",
  "Could not copy.": "Copie impossible.", "Recent media cleared": "Médias récents effacés",
  "Play something first, then set A and B points.": "Lancez d’abord un média, puis définissez les points A et B.",
  "B must be after A. Keep playing, then press again.": "B doit être après A. Continuez la lecture, puis réessayez.",
  "Play a video first, then take a snapshot.": "Lancez d’abord une vidéo, puis prenez une capture.",
  "The video frame is not ready yet.": "L’image vidéo n’est pas encore prête.",
  "Snapshot failed.": "Échec de la capture.",
  "Add media first, then save a playlist.": "Ajoutez d’abord des médias, puis enregistrez une playlist.",
  "Playlist could not be saved.": "La playlist n’a pas pu être enregistrée.",
  "That playlist has no media in it.": "Cette playlist ne contient aucun média.",
  "That playlist could not be read.": "Cette playlist n’a pas pu être lue.",
  "No supported media in what you dropped.": "Aucun média pris en charge dans ce que vous avez déposé."
};

let state = { ...DEFAULTS };
let items = [];
let queueIndex = -1;
let mode = "idle";
let currentPath = "";
let currentItem = null;
let currentUrl = "";
let audioContext = null;
let analyser = null;
let mediaGraph = new WeakMap();
let mpvTimer = null;
let mpvEofHandled = false;
let updateRelease = null;
let updateDownloaded = null;
let toastTimer = null;
let isSeeking = false;
let saveTimer = null;
let selectedPage = "player";
let lastVisualFrame = 0;
let visualizerFrame = 0;
let adminElevationPending = false;
let zoomScale = 1;
let panX = 0;
let panY = 0;
let pinchDistance = 0;
let compareUrl = "";
let seekPreviewUrl = "";
let seekPreviewGeneration = 0;
let seekPreviewPending = null;
let seekPreviewDesired = null;
let seekPreviewBusy = false;
let seekPreviewStep = 1;
let seekPreviewPosition = 0;
let queue = [];
let abLoop = { a: null, b: null };
let lastResumeSave = 0;
let lastDuration = 0;
let lastPosition = 0;
const seekPreviewCache = new Map();
const pointerMap = new Map();
const seekPreviewVideo = $("#seekPreviewSource");
const seekPreview = $("#seekPreview");
const seekPreviewCanvas = $("#seekPreviewCanvas");
const seekPreviewContext = seekPreviewCanvas.getContext("2d");
const video = $("#videoPlayer");
const compareVideo = $("#compareVideo");
const videoSplit = $("#videoSplit");
const comparePane = $("#comparePane");
const audio = $("#audioPlayer");
const seekSlider = $("#seekSlider");
const volumeSlider = $("#volumeSlider");
const canvas = $("#visualizer");
const ctx = canvas.getContext("2d");

function resolvedLanguage() {
  if (state.language === "fr" || state.language === "en") return state.language;
  const system = String(window.navigator.language || "en").toLowerCase();
  return system.startsWith("fr") ? "fr" : "en";
}
function tr(en) { return resolvedLanguage() === "fr" ? (FR[en] || en) : en; }
function localize() {
  $("#pageHeading").textContent = tr(selectedPage === "player" ? "Now Playing" : "Library");
  document.querySelector('[data-page="player"] span:last-child').textContent = tr("Player");
  document.querySelector('[data-page="library"] span:last-child').textContent = tr("Library");
  $(".queue-heading .eyebrow").textContent = tr("UP NEXT");
  $(".queue-heading h2").textContent = tr("Play queue");
  $("#trackTitle").textContent = currentItem ? currentItem.name : tr("Nothing playing");
  $("#trackPath").textContent = currentItem ? (currentItem.realPath || currentItem.streamUrl || currentItem.file?.name || "") : tr("Your music and videos, together");
  $("#emptyState p").textContent = tr("Choose something from your library to begin");
  $("#emptyHint").textContent = tr("Drag & drop files, or press Ctrl+V to paste media or a stream link");
  $("#librarySearch").placeholder = tr("Search your library");
  $("#librarySearchShortcut").textContent = IS_MAC_PLATFORM ? "⌘ K" : "Ctrl K";
  $("#settingsTitle").textContent = tr("Settings");
  $("#appearanceGroupTitle").textContent = tr("Appearance");
  $("#motionGroupTitle").textContent = tr("Motion");
  $("#generalGroupTitle").textContent = tr("General");
  $("#adminGroupTitle").textContent = tr("Administrator");
  $("#smoothAnimationsLabel").textContent = tr("Smooth animations");
  $("#motionDescription").textContent = tr("Hover, click and slide effects. Turn off for a calmer, faster feel.");
  $("#adminSettingLabel").textContent = state.isAdmin ? tr("Running as administrator") : tr("Start as administrator");
  $("#adminDescription").textContent = tr("Windows only · restarts the app with elevated access.");
  $$(".theme-card [data-theme-name]").forEach((node) => { node.textContent = tr(node.dataset.themeName); });
  $(".update-heading h3").textContent = tr("Software updates");
  $(".update-auto-row .setting-copy strong").textContent = tr("Automatic updates");
  $(".update-auto-row .setting-copy span").textContent = tr("Check automatically, download the new installer, then install silently and relaunch when you confirm — or when you quit.");
  $("#checkUpdatesButton").textContent = tr("Check for updates");
  $("#downloadUpdateButton").textContent = tr("Download update");
  $("#downloadUpdateButton").textContent = tr(updateDownloaded ? "Install now & relaunch" : (updateRelease?.manual ? "Open release page" : "Download update"));
  $("#autoUpdateSwitch").setAttribute("aria-checked", String(state.autoUpdate !== false));
  $("#autoUpdateSwitch").classList.toggle("on", state.autoUpdate !== false);
  $("#doneSettings").textContent = tr("Done");
  $("#updateHint").textContent = tr("Checks GitHub for the latest Lumen release and downloads the right installer for this computer. On Windows it installs silently (no wizard) and relaunches Lumen; on macOS the new app replaces this one and reopens; on Linux the AppImage replaces itself and relaunches, while a deb install is updated through the release page.");
  $("#playbackGroupTitle").textContent = tr("Playback");
  $("#ambientSettingLabel").textContent = tr("Ambient visuals");
  $("#ambientSettingDescription").textContent = tr("Animated artwork while audio plays.");
  $("#boostSettingLabel").textContent = tr("Volume boost");
  $("#boostSettingDescription").textContent = tr("Allow volume above 100%, up to 130%.");
  $("#stableSettingLabel").textContent = tr("Stable volume");
  $("#stableSettingDescription").textContent = tr("Reduce loudness jumps between quiet and loud parts.");
  $("#annotationsSettingLabel").textContent = tr("Subtitles and annotations");
  $("#annotationsSettingDescription").textContent = tr("Show subtitle tracks when the file provides them.");
  $(".appearance-group .settings-section-note").textContent = tr("Choose a look that feels right. Your theme is saved automatically.");
  $$(".theme-card small").forEach((node, i) => { node.textContent = tr(["Low-glare charcoal", "Bright and clear", "Follow device appearance"][i]); });
  $(".language-row .setting-copy strong").textContent = tr("Language");
  $(".language-row .setting-copy span").textContent = tr("Choose the interface language.");
  $(".update-heading p").textContent = tr("Real installer, silent install, automatic relaunch.");
  $("#dropOverlayTitle").textContent = tr("Drop media to add it");
  $("#dropOverlayHint").textContent = tr("Files and folders are added to your library.");
  $$("#typeFilter option").forEach((option) => { option.textContent = tr({ all: "All media", audio: "Audio", video: "Video" }[option.value]); });
  $$("#sortSelect option").forEach((option) => {
    option.textContent = tr({
      recent: "Recently added", "name-asc": "Name A–Z", "name-desc": "Name Z–A", type: "Media type",
      "size-desc": "Largest first", "size-asc": "Smallest first",
      "duration-desc": "Longest first", "modified-desc": "Recently modified"
    }[option.value]);
  });
  $("#emptyLibraryButton").lastChild.textContent = ` ${tr("Browse library")}`;
  $("#libraryAddFiles").lastChild.textContent = tr("Add files");
  $("#libraryAddFolder").lastChild.textContent = tr("Add folder");
  $("#queueLibraryButton").firstChild.textContent = tr("Open library ");
  $("#libraryLayoutLabel").textContent = tr("Library layout");
  $("#libraryLayoutDescription").textContent = tr("Poster is the default. Pick the look you like.");
  $$("#libraryLayoutSelect option").forEach((option) => {
    option.textContent = tr({ poster: "Poster", grid: "Grid", list: "List", compact: "Compact" }[option.value]);
  });
  for (const [id, label] of [["libraryPosterView", "Poster"], ["libraryGridView", "Grid"], ["libraryListView", "List"], ["libraryCompactView", "Compact"]]) {
    const button = $(`#${id}`);
    button.title = tr(label);
    button.setAttribute("aria-label", tr(`${label} view`));
  }
  $("#recentButtonLabel").textContent = tr("Recent");
  $("#streamButtonLabel").textContent = tr("Stream");
  $("#playlistButtonLabel").textContent = tr("Playlist");
  $("#uiSizeLabel").textContent = tr("Interface & text size");
  $("#uiSizeDescription").textContent = tr("Make the whole app smaller or larger. Applies right away.");
  $$("#uiSizeControl [data-ui-size]").forEach((button) => {
    button.textContent = tr({ small: "Small", normal: "Normal", large: "Large" }[button.dataset.uiSize]);
  });
  $("#resumeSettingLabel").textContent = tr("Resume where you left off");
  $("#resumeSettingDescription").textContent = tr("Continue each file from its last position.");
  $("#eqSettingLabel").textContent = tr("Equalizer");
  $("#eqSettingDescription").textContent = tr("Sound preset for inline playback.");
  $$("#eqSelect option").forEach((option) => {
    option.textContent = tr({ flat: "Flat", bass: "Bass boost", vocal: "Vocal", treble: "Treble", night: "Night" }[option.value]);
  });
  $("#aspectSettingLabel").textContent = tr("Aspect ratio");
  $("#aspectSettingDescription").textContent = tr("How video fills the player.");
  $$("#aspectSelect option").forEach((option) => {
    if (option.value === "auto") option.textContent = tr("Auto");
    if (option.value === "fill") option.textContent = tr("Fill");
  });
  $("#audioDelayLabel").textContent = tr("Audio delay");
  $("#audioDelayDescription").textContent = tr("Shift sound earlier or later, in milliseconds.");
  $("#subtitleDelayLabel").textContent = tr("Subtitle delay");
  $("#subtitleDelayDescription").textContent = tr("Shift subtitles earlier or later, in milliseconds.");
  $("#recentSettingLabel").textContent = tr("Recent media");
  $("#recentSettingDescription").textContent = tr("Recently played items, shown in the library and right-click menu.");
  $("#clearRecentButton").textContent = tr("Clear");
  $("#playlistSettingLabel").textContent = tr("Playlist");
  $("#playlistSettingDescription").textContent = tr("Save the queue as an .m3u file, or load one.");
  $("#savePlaylistButton").textContent = tr("Save");
  $("#loadPlaylistButton").textContent = tr("Load");
  $("#streamTitle").textContent = tr("Open stream");
  $("#streamHint").textContent = tr("Paste an http(s) media or stream link. It is added to your library and starts playing.");
  $("#cancelStream").textContent = tr("Cancel");
  $("#playStreamButton").lastChild.textContent = tr("Play stream");
  syncAbLoop();
  applyAspectRatio();
  renderLibrary();
}

function installIcons() {
  $$('[data-icon]').forEach((node) => { node.innerHTML = ICONS[node.dataset.icon] || ""; });
}
function setIcon(button, name) {
  const icon = button?.querySelector("[data-icon]");
  if (icon) { icon.dataset.icon = name; icon.innerHTML = ICONS[name] || ""; }
}
function notify(message, isError = false) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("hidden"), 2400);
}
function prettyTime(value) {
  const seconds = Math.max(0, Math.floor(Number(value) || 0));
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  return hours ? `${hours}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}` : `${mins}:${String(secs).padStart(2, "0")}`;
}
function normalizePath(filePath) {
  const value = String(filePath || "").replaceAll("\\", "/");
  // Windows paths are case-insensitive; POSIX paths are not.
  return /^[a-zA-Z]:\//.test(value) || String(filePath).includes("\\") ? value.toLocaleLowerCase() : value;
}
function formatBytes(bytes) {
  const value = Number(bytes);
  if (!Number.isFinite(value) || value <= 0) return "";
  const units = ["B", "KB", "MB", "GB"];
  let size = value;
  let unit = 0;
  while (size >= 1024 && unit < units.length - 1) { size /= 1024; unit++; }
  return `${size >= 100 || unit === 0 ? Math.round(size) : size.toFixed(1)} ${units[unit]}`;
}
function itemMeta(item) {
  const meta = (state.libraryMeta && state.libraryMeta[item.path]) || {};
  return {
    size: Number(item.size) || Number(meta.size) || 0,
    modified: Number(item.modified) || Number(meta.modified) || 0,
    duration: Number(item.duration) || Number(meta.duration) || 0
  };
}
function metaLine(item) {
  const meta = itemMeta(item);
  const parts = [item.extension];
  if (meta.duration) parts.push(prettyTime(meta.duration));
  if (meta.size) parts.push(formatBytes(meta.size));
  return parts.join(" · ");
}
function itemForPath(filePath, file = null) {
  const raw = String(filePath || file?.name || "");
  if (!file && /^https?:\/\//i.test(raw)) {
    let url = null;
    try { url = new URL(raw); } catch {}
    if (url) {
      const segment = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || "");
      const dot = segment.lastIndexOf(".");
      const ext = dot > 0 ? segment.slice(dot + 1).toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
      const audioExt = new Set(["MP3", "FLAC", "WAV", "OGG", "OGA", "OPUS", "M4A", "AAC", "WMA", "AIFF", "AIF", "APE", "AC3", "AMR", "WV"]);
      const meta = (state.libraryMeta && state.libraryMeta[raw]) || {};
      return {
        path: raw, realPath: "", streamUrl: raw,
        name: (dot > 0 ? segment.slice(0, dot) : segment) || url.hostname,
        extension: ext || "STREAM", kind: audioExt.has(ext) ? "audio" : "video", file: null,
        size: 0, modified: 0, duration: Number(meta.duration) || 0
      };
    }
  }
  const basename = raw.split(/[\\/]/).pop() || "Media";
  const dot = basename.lastIndexOf(".");
  const ext = dot >= 0 ? basename.slice(dot + 1).toUpperCase() : "MEDIA";
  const name = dot >= 0 ? basename.slice(0, dot) : basename;
  const audioExt = new Set(["MP3", "FLAC", "WAV", "OGG", "OGA", "OPUS", "M4A", "AAC", "WMA", "AIFF", "AIF", "APE", "AC3", "AMR", "WV"]);
  const itemPath = file ? `browser://${file.webkitRelativePath || file.name}` : raw;
  const meta = (state.libraryMeta && state.libraryMeta[itemPath]) || {};
  return {
    path: itemPath, realPath: file ? "" : raw, name, extension: ext,
    kind: audioExt.has(ext) ? "audio" : "video", file,
    size: Number(file?.size) || Number(meta.size) || 0,
    modified: Number(file?.lastModified) || Number(meta.modified) || 0,
    duration: Number(meta.duration) || 0
  };
}
function queueItems() {
  return queue.map((path) => items.find((item) => item.path === path)).filter(Boolean);
}
function syncQueueIndex() {
  queueIndex = currentPath ? queue.indexOf(currentPath) : -1;
}
function persist(immediate = false) {
  state.library = items.filter((item) => !item.path.startsWith("browser://")).map((item) => item.path);
  const librarySet = new Set(state.library);
  state.queue = queue.filter((path) => librarySet.has(path));
  state.recent = (state.recent || []).filter((path) => librarySet.has(path) || /^https?:\/\//i.test(path)).slice(0, 30);
  state.resumePositions = Object.fromEntries(
    Object.entries(state.resumePositions || {}).filter(([key]) => librarySet.has(key))
  );
  const keep = new Set(state.library);
  state.libraryMeta = Object.fromEntries(
    Object.entries(state.libraryMeta || {}).filter(([key]) => keep.has(key))
  );
  for (const item of items) {
    if (item.path.startsWith("browser://")) continue;
    const meta = { ...(state.libraryMeta[item.path] || {}) };
    if (item.size) meta.size = item.size;
    if (item.modified) meta.modified = item.modified;
    if (item.duration) meta.duration = item.duration;
    if (Object.keys(meta).length) state.libraryMeta[item.path] = meta;
  }
  const save = () => {
    if (API) API.saveState(state).catch(() => {});
    else localStorage.setItem("lumen-state", JSON.stringify({ ...state, library: state.library }));
  };
  clearTimeout(saveTimer);
  if (immediate) save();
  else saveTimer = setTimeout(save, 180);
}
const KNOWN_EXTENSIONS = new Set(["MP4","M4V","MKV","AVI","MOV","WMV","WEBM","FLV","MPG","MPEG","M2TS","MTS","TS","3GP","OGV","VOB","ASF","RM","RMVB","MP3","FLAC","WAV","OGG","OGA","OPUS","M4A","AAC","WMA","AIFF","AIF","APE","AC3","AMR","WV"]);
function isKnownMedia(item) { return Boolean(item.streamUrl) || KNOWN_EXTENSIONS.has(item.extension); }

let metadataRefreshRunning = false;
async function refreshMetadata() {
  if (!API || typeof API.statFiles !== "function" || metadataRefreshRunning) return;
  const missing = items.filter((item) => item.realPath && (!item.size || !item.modified));
  if (missing.length) {
    metadataRefreshRunning = true;
    try {
      const stats = await API.statFiles(missing.map((item) => item.realPath));
      let changed = false;
      for (const item of missing) {
        const stat = stats[item.realPath];
        if (stat) { item.size = stat.size; item.modified = stat.modified; changed = true; }
      }
      if (changed) { renderQueue(); renderLibrary(); persist(); }
    } catch {} finally { metadataRefreshRunning = false; }
  }
  probeDurations();
}

let durationProbeRunning = false;
async function probeDurations() {
  if (durationProbeRunning) return;
  const candidates = items.filter((item) =>
    !item.duration && !item.streamUrl && (item.file || (API && canPlayInBrowser(item, item.kind === "audio" ? audio : video))));
  if (!candidates.length) return;
  durationProbeRunning = true;
  try {
    for (const item of candidates.slice(0, 200)) {
      const duration = await probeOneDuration(item);
      if (duration > 0) {
        item.duration = duration;
        if (item.path === currentPath) renderQueue();
      }
    }
    renderQueue(); renderLibrary(); persist();
  } finally { durationProbeRunning = false; }
}
function probeOneDuration(item) {
  return new Promise((resolve) => {
    const element = document.createElement(item.kind === "audio" ? "audio" : "video");
    const url = item.file ? URL.createObjectURL(item.file) : API.fileUrl(item.realPath);
    let done = false;
    const finish = (value) => {
      if (done) return;
      done = true;
      element.removeAttribute("src");
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      resolve(value);
    };
    element.preload = "metadata";
    element.muted = true;
    element.onloadedmetadata = () => finish(Number.isFinite(element.duration) ? element.duration : 0);
    element.onerror = () => finish(0);
    setTimeout(() => finish(0), 4000);
    element.src = url;
  });
}

function addPaths(paths, files = []) {
  const fileMap = new Map();
  for (const file of files) {
    fileMap.set(file.name, file);
    if (file.webkitRelativePath) fileMap.set(file.webkitRelativePath, file);
  }
  const seen = new Set(items.map((item) => normalizePath(item.path)));
  let added = 0;
  for (const path of paths) {
    const file = fileMap.get(path) || fileMap.get(String(path).split(/[\\/]/).pop());
    const item = itemForPath(file ? `browser://${file.webkitRelativePath || file.name}` : path, file);
    if (!isKnownMedia(item)) continue;
    const key = normalizePath(item.path);
    if (!seen.has(key)) { seen.add(key); items.push(item); queue.push(item.path); added++; }
  }
  renderQueue(); renderLibrary(); persist(true);
  if (added) {
    notify(`${added} ${added === 1 ? "item" : "items"} added`);
    refreshMetadata();
  }
  return added;
}
async function chooseFiles() {
  if (API) {
    try {
      const paths = await API.openFiles();
      if (paths.length) { addPaths(paths); if (mode === "idle") playPath(paths[0]); }
    } catch (error) { showError(error.message); }
  } else { $("#browserFileInput").click(); }
}
async function chooseFolder() {
  if (API) {
    $("#scanStatus").classList.remove("hidden");
    try {
      const paths = await API.openFolder();
      if (paths.length) addPaths(paths);
      else if (!paths) notify("Folder scan finished");
    } catch (error) { showError(error.message); }
    finally { $("#scanStatus").classList.add("hidden"); }
  } else { $("#browserFolderInput").click(); }
}
function getSource(item) {
  if (item.file) return URL.createObjectURL(item.file);
  if (item.streamUrl) return item.streamUrl;
  return API ? API.fileUrl(item.realPath || item.path) : "";
}
function canPlayInBrowser(item, element) {
  if (item.streamUrl) {
    // Try Chromium first for streams (mp4/webm/mp3/HLS where supported);
    // a decode error falls back to the mpv engine in playPath.
    if (item.extension === "M3U8") return Boolean(element.canPlayType("application/vnd.apple.mpegurl"));
    return true;
  }
  const ext = `.${item.extension.toLowerCase()}`;
  const mime = item.kind === "audio" ? ({".mp3":"audio/mpeg",".wav":"audio/wav",".ogg":"audio/ogg",".oga":"audio/ogg",".opus":"audio/ogg",".m4a":"audio/mp4",".aac":"audio/aac",".flac":"audio/flac"}[ext]) : ({".mp4":"video/mp4",".m4v":"video/mp4",".webm":"video/webm",".ogv":"video/ogg"}[ext]);
  return Boolean(mime && element.canPlayType(mime));
}
function loadMediaElement(element, item) {
  if (currentUrl && currentUrl.startsWith("blob:")) URL.revokeObjectURL(currentUrl);
  currentUrl = getSource(item);
  element.src = currentUrl;
  element.load();
  if (element === video) configureSeekPreview(currentUrl);
}
function configureSeekPreview(source) {
  if (!source || source === seekPreviewUrl) return;
  const generation = ++seekPreviewGeneration;
  seekPreviewUrl = source;
  seekPreviewCache.clear();
  seekPreviewPending = seekPreviewDesired = null;
  seekPreviewBusy = false;
  seekPreview.classList.remove("frame-ready", "preview-failed");
  seekPreviewVideo.onloadedmetadata = () => {
    if (generation !== seekPreviewGeneration) return;
    try { [...seekPreviewVideo.textTracks].forEach((track) => { track.mode = "disabled"; }); } catch {}
    const duration = Number(seekPreviewVideo.duration) || 0;
    seekPreviewStep = duration > 900 ? 4 : duration > 300 ? 2 : 1;
    if (!seekPreview.classList.contains("hidden")) requestSeekPreview(seekPreviewPosition);
  };
  seekPreviewVideo.preload = "metadata";
  seekPreviewVideo.muted = true;
  seekPreviewVideo.playsInline = true;
  seekPreviewVideo.src = source;
  seekPreviewVideo.load();
}
function hideSeekPreview() {
  seekPreview.classList.add("hidden");
  seekPreviewPending = seekPreviewDesired = null;
}
function showSeekPreviewAt(clientX) {
  if (mode !== "video" || !Number.isFinite(video.duration) || video.duration <= 0) { hideSeekPreview(); return; }
  const sliderRect = seekSlider.getBoundingClientRect();
  const rowRect = $("#seekRow").getBoundingClientRect();
  if (!sliderRect.width || !rowRect.width) return;
  const ratio = Math.max(0, Math.min(1, (clientX - sliderRect.left) / sliderRect.width));
  seekPreviewPosition = isSeeking ? Number(seekSlider.value) / 10 : ratio * video.duration;
  const previewHalfWidth = Math.min(109, Math.max(8, rowRect.width / 2 - 8));
  const center = Math.max(previewHalfWidth, Math.min(rowRect.width - previewHalfWidth, sliderRect.left - rowRect.left + ratio * sliderRect.width));
  seekPreview.style.left = `${center}px`;
  $("#seekPreviewTime").textContent = prettyTime(seekPreviewPosition);
  seekPreview.classList.remove("hidden");
  requestSeekPreview(seekPreviewPosition);
}
function requestSeekPreview(seconds) {
  if (mode !== "video" || !seekPreviewUrl || !Number.isFinite(video.duration)) return;
  const duration = Math.max(0, Number(seekPreviewVideo.duration) || Number(video.duration) || 0);
  if (!duration) return;
  const bucket = Math.max(0, Math.min(Math.floor(duration / seekPreviewStep), Math.floor(seconds / seekPreviewStep)));
  seekPreviewDesired = bucket;
  if (seekPreviewCache.has(bucket)) {
    seekPreviewContext.putImageData(seekPreviewCache.get(bucket), 0, 0);
    seekPreview.classList.add("frame-ready");
    return;
  }
  seekPreview.classList.remove("frame-ready", "preview-failed");
  if (seekPreviewBusy || seekPreviewVideo.readyState < 1) return;
  seekPreviewBusy = true;
  const target = Math.min(duration, bucket * seekPreviewStep);
  seekPreviewPending = { bucket, generation: seekPreviewGeneration, target };
  if (Math.abs((Number(seekPreviewVideo.currentTime) || 0) - target) < .02) {
    requestAnimationFrame(captureSeekPreviewFrame);
  } else {
    try { seekPreviewVideo.currentTime = target; }
    catch { seekPreviewBusy = false; seekPreviewPending = null; }
  }
}
function captureSeekPreviewFrame() {
  const pending = seekPreviewPending;
  if (!pending || pending.generation !== seekPreviewGeneration) return;
  if (Math.abs((Number(seekPreviewVideo.currentTime) || 0) - pending.target) > .2) return;
  if (seekPreviewVideo.readyState < 2) {
    seekPreviewVideo.addEventListener("loadeddata", captureSeekPreviewFrame, { once: true });
    return;
  }
  let capturedFrame = false;
  try {
    const width = seekPreviewCanvas.width;
    const height = seekPreviewCanvas.height;
    const sourceWidth = seekPreviewVideo.videoWidth;
    const sourceHeight = seekPreviewVideo.videoHeight;
    if (!sourceWidth || !sourceHeight) throw new Error("Video frame is not ready.");
    seekPreviewContext.fillStyle = "#080a10";
    seekPreviewContext.fillRect(0, 0, width, height);
    const scale = Math.min(width / sourceWidth, height / sourceHeight);
    const drawWidth = sourceWidth * scale;
    const drawHeight = sourceHeight * scale;
    seekPreviewContext.drawImage(seekPreviewVideo, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
    const frame = seekPreviewContext.getImageData(0, 0, width, height);
    seekPreviewCache.set(pending.bucket, frame);
    capturedFrame = true;
    if (seekPreviewCache.size > 28) seekPreviewCache.delete(seekPreviewCache.keys().next().value);
    if (!seekPreview.classList.contains("hidden") && seekPreviewDesired === pending.bucket) {
      seekPreviewContext.putImageData(frame, 0, 0);
      seekPreview.classList.add("frame-ready");
    }
  } catch {}
  if (!capturedFrame) {
    seekPreview.classList.add("preview-failed");
    if (seekPreviewDesired === pending.bucket) seekPreviewDesired = null;
  }
  seekPreviewPending = null;
  seekPreviewBusy = false;
  if (seekPreviewDesired !== null && !seekPreviewCache.has(seekPreviewDesired)) {
    if (!capturedFrame && seekPreviewDesired === pending.bucket) {
      seekPreviewDesired = null;
      seekPreview.classList.add("preview-failed");
    } else requestSeekPreview(seekPreviewPosition);
  }
}
async function initAudioGraph(element) {
  if (!window.AudioContext && !window.webkitAudioContext) return null;
  if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (!mediaGraph.has(element)) {
    const source = audioContext.createMediaElementSource(element);
    const eq = EQ_FREQUENCIES.map((frequency) => {
      const filter = audioContext.createBiquadFilter();
      filter.type = "peaking"; filter.frequency.value = frequency; filter.Q.value = 1; filter.gain.value = 0;
      return filter;
    });
    const compressor = audioContext.createDynamicsCompressor();
    const gain = audioContext.createGain();
    const delay = audioContext.createDelay(2.5);
    const meter = audioContext.createAnalyser();
    meter.fftSize = 128;
    compressor.threshold.value = 0;
    compressor.knee.value = 0;
    compressor.ratio.value = 1;
    compressor.attack.value = 0.003;
    compressor.release.value = 0.18;
    let node = source;
    for (const filter of eq) { node.connect(filter); node = filter; }
    node.connect(compressor); compressor.connect(gain); gain.connect(delay); delay.connect(meter); meter.connect(audioContext.destination);
    mediaGraph.set(element, { source, eq, compressor, gain, delay, meter });
  }
  analyser = mediaGraph.get(element).meter;
  if (audioContext.state === "suspended") await audioContext.resume();
  applyAudioSettings(element);
  return mediaGraph.get(element);
}
function applyAudioSettings(element) {
  const graph = mediaGraph.get(element);
  if (graph) {
    graph.gain.gain.value = Math.min(state.volume / 100, state.volumeBoost ? 1.3 : 1);
    graph.compressor.threshold.value = state.stableVolume ? -18 : 0;
    graph.compressor.knee.value = state.stableVolume ? 18 : 0;
    graph.compressor.ratio.value = state.stableVolume ? 4 : 1;
    const gains = EQ_PRESETS[state.eqPreset] || EQ_PRESETS.flat;
    graph.eq?.forEach((filter, i) => { filter.gain.value = gains[i] || 0; });
    // WebAudio can only delay sound, not advance it; negative delay applies in mpv mode.
    if (graph.delay) graph.delay.delayTime.value = Math.max(0, Number(state.audioDelay) || 0) / 1000;
  } else if (element) {
    element.volume = Math.min(state.volume / 100, 1);
  }
  if (element && "playbackRate" in element) element.playbackRate = Number(state.speed) || 1;
}
function stopMpvPoll() { clearInterval(mpvTimer); mpvTimer = null; }
function startMpvPoll() {
  stopMpvPoll();
  mpvTimer = setInterval(async () => {
    if (mode !== "mpv" || !API) return;
    try {
      const s = await API.mpvState();
      if (!s.running) return;
      updateProgress(s.position, s.duration);
      if ($("#playButton").dataset.paused !== String(s.paused)) setPausedState(s.paused);
      if (s.eof && !mpvEofHandled) {
        mpvEofHandled = true;
        endedPlayback();
      } else if (!s.eof) mpvEofHandled = false;
    } catch {}
  }, 360);
}
function setPausedState(paused) {
  $("#playButton").dataset.paused = String(paused);
  $("#playButton").setAttribute("aria-label", paused ? "Play" : "Pause");
  setIcon($("#playButton"), paused ? "play" : "pause");
  $("#stageMode").textContent = paused ? "PAUSED" : (mode === "mpv" ? "MPV PLAYER" : "PLAYING");
}
function updateProgress(position, duration) {
  const d = Math.max(0, Number(duration) || 0);
  if (d) lastDuration = d;
  lastPosition = Math.max(0, Number(position) || 0);
  const p = Math.max(0, Math.min(d || Infinity, Number(position) || 0));
  if (!isSeeking) {
    $("#currentTime").textContent = prettyTime(p);
    seekSlider.value = String(Math.floor(p * 10));
  }
  $("#durationTime").textContent = prettyTime(d);
  seekSlider.max = String(Math.max(1, Math.floor(d * 10)));
  const displayedPosition = isSeeking ? Number(seekSlider.value) / 10 : p;
  const pct = d ? `${Math.max(0, Math.min(100, displayedPosition / d * 100))}%` : "0%";
  seekSlider.style.setProperty("--range", pct);
  $("#seekSlider").disabled = !d;
  if (abLoop.a !== null && abLoop.b !== null && abLoop.b > abLoop.a && p >= abLoop.b && mode !== "idle") {
    seekTo(abLoop.a);
    return;
  }
  const now = Date.now();
  if (currentPath && p > 0 && now - lastResumeSave > 5000 && $("#playButton").dataset.paused !== "true") {
    lastResumeSave = now;
    saveResumePosition(p, d);
  }
}
function setVolume(value, save = true) {
  const max = state.volumeBoost ? 130 : 100;
  const nextVolume = Math.max(0, Math.min(max, Number(value) || 0));
  if (nextVolume > 0) state.lastVolume = nextVolume;
  else if (state.volume > 0) state.lastVolume = state.volume;
  state.volume = nextVolume;
  volumeSlider.max = String(max);
  volumeSlider.value = String(state.volume);
  volumeSlider.style.setProperty("--range", `${state.volume / max * 100}%`);
  $("#volumeLabel").textContent = `${Math.round(state.volume)}%`;
  const muteButton = $("#muteButton");
  const muted = state.volume <= 0;
  setIcon(muteButton, muted ? "mute" : "volume");
  muteButton.setAttribute("aria-label", muted ? "Unmute" : "Mute");
  muteButton.title = muted ? "Unmute" : "Mute";
  if (mode === "mpv" && API) API.mpvCommand("volume", state.volume).catch(() => {});
  else { applyAudioSettings(mode === "audio" ? audio : video); }
  if (save) persist();
}
function syncPlaybackOptions() {
  const options = [
    ["ambientButton", state.ambient],
    ["boostButton", state.volumeBoost],
    ["stableButton", state.stableVolume]
  ];
  for (const [id, active] of options) {
    const button = $(`#${id}`);
    button.classList.toggle("active", Boolean(active));
    button.setAttribute("aria-pressed", String(Boolean(active)));
  }
  volumeSlider.max = String(state.volumeBoost ? 130 : 100);
  const switches = [
    ["ambientSwitch", state.ambient],
    ["boostSwitch", state.volumeBoost],
    ["stableSwitch", state.stableVolume],
    ["annotationsSwitch", state.annotations]
  ];
  for (const [id, active] of switches) {
    const button = $(`#${id}`);
    if (!button) continue;
    button.setAttribute("aria-checked", String(Boolean(active)));
    button.classList.toggle("on", Boolean(active));
  }
}
function togglePlaybackOption(option) {
  state[option] = !state[option];
  if (option === "ambient") $("#visualizer").classList.toggle("hidden", mode !== "audio" || !state.ambient);
  if (option === "volumeBoost") {
    if (!state.volumeBoost && state.volume > 100) state.volume = 100;
    setVolume(state.volume, false);
    if (mode === "mpv" && API) API.mpvCommand("volume-max", state.volumeBoost).catch(() => {});
  }
  if (option === "stableVolume") {
    if (mode === "mpv" && API) API.mpvCommand("stable-volume", state.stableVolume).catch(() => {});
    else applyAudioSettings(mode === "audio" ? audio : video);
  }
  if (option === "annotations") {
    if (mode === "mpv" && API) API.mpvCommand("annotations", state.annotations).catch(() => {});
    if (mode === "video") refreshHtmlTracks();
  }
  syncPlaybackOptions();
  persist();
}
function applyZoom() {
  video.style.transform = `translate(${panX}px, ${panY}px) scale(${zoomScale})`;
  $("#zoomReadout").textContent = `${Math.round(zoomScale * 100)}%`;
  $("#zoomOutButton").disabled = zoomScale <= 1;
  $("#zoomResetButton").disabled = zoomScale <= 1 && panX === 0 && panY === 0;
}
function setZoom(value) {
  zoomScale = Math.max(1, Math.min(4, Math.round(Number(value) * 100) / 100));
  if (zoomScale === 1) panX = panY = 0;
  const rect = $("#mediaStage").getBoundingClientRect();
  panX = Math.max(-rect.width * (zoomScale - 1) / 2, Math.min(rect.width * (zoomScale - 1) / 2, panX));
  panY = Math.max(-rect.height * (zoomScale - 1) / 2, Math.min(rect.height * (zoomScale - 1) / 2, panY));
  applyZoom();
}
function resetZoom() { zoomScale = 1; panX = panY = 0; pointerMap.clear(); pinchDistance = 0; applyZoom(); }
function availableCompareItems() {
  return items.filter((item) => item.kind === "video" && item.path !== currentPath && (item.file || canPlayInBrowser(item, video)));
}
function refreshStageTools() {
  const isInlineVideo = mode === "video";
  $("#stageTools").classList.toggle("hidden", !isInlineVideo);
  $("#splitButton").disabled = availableCompareItems().length === 0;
  const pipSupported = isInlineVideo && typeof video.requestPictureInPicture === "function" &&
    document.pictureInPictureEnabled !== false;
  $("#pipButton").classList.toggle("hidden", !pipSupported);
}
function clearComparison() {
  compareVideo.pause();
  compareVideo.classList.remove("active");
  compareVideo.removeAttribute("src");
  compareVideo.load();
  comparePane.classList.add("hidden");
  videoSplit.classList.remove("split-visible");
  if (compareUrl.startsWith("blob:")) URL.revokeObjectURL(compareUrl);
  compareUrl = "";
  $("#compareSelect").value = "";
  $("#compareSelect").classList.add("hidden");
  $("#splitButton").classList.remove("active");
  const label = $("#splitButton").querySelector("span:last-child");
  if (label) label.textContent = "Split view";
}
function toggleSplitView() {
  if (mode !== "video") return;
  if (videoSplit.classList.contains("split-visible")) { clearComparison(); return; }
  const choices = availableCompareItems();
  if (!choices.length) { notify("Add another browser-playable video to compare."); return; }
  const select = $("#compareSelect");
  select.replaceChildren(new Option("Choose video…", ""));
  for (const item of choices) select.add(new Option(item.name, item.path));
  select.classList.remove("hidden");
  select.focus();
}
function loadComparison(filePath) {
  const item = items.find((entry) => entry.path === filePath);
  if (!item) return;
  if (compareUrl.startsWith("blob:")) URL.revokeObjectURL(compareUrl);
  compareUrl = item.file ? URL.createObjectURL(item.file) : API.fileUrl(item.realPath || item.path);
  compareVideo.src = compareUrl;
  compareVideo.classList.add("active");
  compareVideo.muted = true;
  compareVideo.playbackRate = Number(state.speed) || 1;
  compareVideo.load();
  comparePane.classList.remove("hidden");
  videoSplit.classList.add("split-visible");
  $("#compareSelect").classList.add("hidden");
  $("#splitButton").classList.add("active");
  const label = $("#splitButton").querySelector("span:last-child");
  if (label) label.textContent = "Close split";
  if ($("#playButton").dataset.paused !== "true") compareVideo.play().catch(() => {});
}
function constrainPan() {
  const rect = $("#mediaStage").getBoundingClientRect();
  panX = Math.max(-rect.width * (zoomScale - 1) / 2, Math.min(rect.width * (zoomScale - 1) / 2, panX));
  panY = Math.max(-rect.height * (zoomScale - 1) / 2, Math.min(rect.height * (zoomScale - 1) / 2, panY));
  applyZoom();
}

function renderQueue() {
  const list = $("#queueList"); list.replaceChildren();
  const queued = queueItems();
  $("#queueCount").textContent = String(queued.length);
  $("#queueEmpty").classList.toggle("hidden", queued.length > 0);
  list.classList.toggle("hidden", queued.length === 0);
  queued.forEach((item, index) => {
    const row = document.createElement("div"); row.className = `queue-item${item.path === currentPath ? " current" : ""}`;
    row.dataset.path = item.path;
    const type = document.createElement("span"); type.className = `queue-type ${item.kind}`; type.title = tr(item.kind === "audio" ? "Audio" : "Video"); type.innerHTML = ICONS[item.kind === "audio" ? "music" : "video"];
    const copy = document.createElement("span"); copy.className = "queue-info";
    const title = document.createElement("span"); title.className = "queue-name"; title.textContent = item.name;
    const sub = document.createElement("span"); sub.className = "queue-sub"; sub.textContent = metaLine(item);
    copy.append(title, sub);
    const play = document.createElement("button"); play.className = "queue-remove queue-play"; play.title = tr("Play"); play.setAttribute("aria-label", `${tr("Play")} ${item.name}`); play.innerHTML = ICONS.play;
    play.addEventListener("click", (event) => { event.stopPropagation(); playPath(item.path); });
    const remove = document.createElement("button"); remove.className = "queue-remove"; remove.title = tr("Remove from queue"); remove.setAttribute("aria-label", `${tr("Remove from queue")} ${item.name}`); remove.innerHTML = ICONS.close;
    remove.addEventListener("click", (event) => { event.stopPropagation(); removeFromQueue(index); });
    row.append(type, copy, play, remove);
    row.addEventListener("click", () => playPath(item.path));
    list.append(row);
  });
}
function removeFromQueue(index) {
  if (index < 0 || index >= queue.length) return;
  queue.splice(index, 1);
  syncQueueIndex();
  renderQueue(); persist(true);
}
function moveQueueItem(index, delta) {
  const target = index + delta;
  if (index < 0 || target < 0 || index >= queue.length || target >= queue.length) return;
  [queue[index], queue[target]] = [queue[target], queue[index]];
  syncQueueIndex();
  renderQueue(); persist(true);
}
function queueItemNext(path) {
  queue = queue.filter((entry) => entry !== path);
  const at = currentPath && currentPath !== path ? queue.indexOf(currentPath) : -1;
  queue.splice(at + 1, 0, path);
  syncQueueIndex();
  renderQueue(); persist(true);
}
function addToQueue(path) {
  if (!queue.includes(path)) queue.push(path);
  syncQueueIndex();
  renderQueue(); persist(true);
}
function removeItem(index) {
  const [removed] = items.splice(index, 1);
  if (removed) {
    queue = queue.filter((path) => path !== removed.path);
    state.recent = (state.recent || []).filter((path) => path !== removed.path);
    if (state.resumePositions) delete state.resumePositions[removed.path];
  }
  if (removed?.path === currentPath) stopPlayback();
  syncQueueIndex();
  renderQueue(); renderLibrary(); persist(true);
}
function renderLibrary() {
  const query = $("#librarySearch").value.trim().toLocaleLowerCase();
  const kind = $("#typeFilter").value;
  const order = $("#sortSelect").value;
  const matches = items.map((item, index) => ({ item, index })).filter(({ item }) => {
    const matchesType = kind === "all" || item.kind === kind;
    const matchesQuery = `${item.name} ${item.extension} ${item.realPath} ${item.streamUrl || ""}`.toLocaleLowerCase().includes(query);
    return matchesType && matchesQuery;
  });
  const byName = (a, b) => a.item.name.localeCompare(b.item.name, undefined, { numeric: true, sensitivity: "base" });
  const byMeta = (key, direction) => (a, b) => {
    const av = itemMeta(a.item)[key];
    const bv = itemMeta(b.item)[key];
    if (!av && !bv) return byName(a, b);
    if (!av) return 1;
    if (!bv) return -1;
    return direction * (av - bv) || byName(a, b);
  };
  if (order === "name-asc") matches.sort(byName);
  else if (order === "name-desc") matches.sort((a, b) => byName(b, a));
  else if (order === "type") matches.sort((a, b) => a.item.kind.localeCompare(b.item.kind) || byName(a, b));
  else if (order === "size-desc") matches.sort(byMeta("size", -1));
  else if (order === "size-asc") matches.sort(byMeta("size", 1));
  else if (order === "duration-desc") matches.sort(byMeta("duration", -1));
  else if (order === "modified-desc") matches.sort(byMeta("modified", -1));
  else matches.sort((a, b) => b.index - a.index);
  const visible = matches.map(({ item }) => item);
  const count = visible.length;
  $("#libraryCount").textContent = `${count} ${tr("items")}${kind !== "all" ? ` · ${tr(kind === "audio" ? "Audio" : "Video")}` : ""}`;
  const layout = ["poster", "grid", "list", "compact"].includes(state.libraryView) ? state.libraryView : "poster";
  state.libraryView = layout;
  const listEl = $("#libraryList");
  listEl.classList.toggle("library-grid", layout === "grid");
  listEl.classList.toggle("library-poster", layout === "poster");
  listEl.classList.toggle("library-compact", layout === "compact");
  for (const [id, value] of [["libraryPosterView", "poster"], ["libraryGridView", "grid"], ["libraryListView", "list"], ["libraryCompactView", "compact"]]) {
    const button = $(`#${id}`);
    button.classList.toggle("active", layout === value);
    button.setAttribute("aria-pressed", String(layout === value));
  }
  const layoutSelect = $("#libraryLayoutSelect");
  if (layoutSelect) layoutSelect.value = layout;
  $("#heroLibraryCount").textContent = String(items.length);
  $("#libraryEmpty").classList.toggle("hidden", count > 0);
  $("#libraryList").classList.toggle("hidden", count === 0);
  $("#libraryEmpty h2").textContent = items.length ? tr("No media found") : tr("Your library is ready");
  $("#libraryEmpty p").textContent = items.length ? tr("Try another search or media filter.") : tr("Add media files, scan a folder, drag & drop, or paste with Ctrl+V.");
  $("#libraryEmptyAdd").classList.toggle("hidden", items.length > 0);
  const RENDER_LIMIT = 600;
  const rendered = visible.slice(0, RENDER_LIMIT);
  if (visible.length > RENDER_LIMIT) {
    $("#libraryCount").textContent += ` · ${tr("Showing the first")} ${RENDER_LIMIT} ${tr("of")} ${visible.length} — ${tr("search to narrow the list")}`;
  }
  const list = $("#libraryList"); list.replaceChildren();
  const fragment = document.createDocumentFragment();
  for (const item of rendered) {
    const row = document.createElement("article"); row.className = `library-row ${item.kind === "audio" ? "media-audio" : "media-video"}${item.path === currentPath ? " is-playing" : ""}`; row.dataset.path = item.path;
    const play = document.createElement("button"); play.className = "library-play"; play.setAttribute("aria-label", `${tr("Play")} ${item.name}`); play.innerHTML = `<span class="library-type-icon">${ICONS[item.kind === "audio" ? "music" : "video"]}</span><span class="library-play-badge">${ICONS.play}</span>`;
    play.title = tr(item.kind === "audio" ? "Audio" : "Video");
    play.addEventListener("click", () => playPath(item.path));
    const copy = document.createElement("div"); copy.className = "library-row-copy";
    const name = document.createElement("span"); name.className = "library-row-name"; name.textContent = item.name;
    const filePath = document.createElement("span"); filePath.className = "library-row-path"; filePath.textContent = `${item.realPath || item.streamUrl || item.file?.webkitRelativePath || item.file?.name || "Local media"}`;
    filePath.title = filePath.textContent;
    copy.append(name, filePath); copy.addEventListener("click", () => playPath(item.path));
    const type = document.createElement("span"); type.className = "library-kind"; type.textContent = metaLine(item);
    const reveal = document.createElement("button"); reveal.className = "library-reveal"; reveal.setAttribute("aria-label", `${tr("Show in folder")} ${item.name}`); reveal.title = tr("Show in folder"); reveal.innerHTML = ICONS.reveal;
    reveal.classList.toggle("hidden", !item.realPath || !API);
    reveal.addEventListener("click", () => { if (API && item.realPath) API.revealFile(item.realPath).catch(() => {}); });
    const remove = document.createElement("button"); remove.className = "library-remove"; remove.setAttribute("aria-label", `${tr("Remove")} ${item.name}`); remove.title = tr("Remove from library"); remove.innerHTML = ICONS.close;
    remove.addEventListener("click", () => removeItem(items.indexOf(item)));
    row.append(play, copy, type, reveal, remove);
    fragment.append(row);
  }
  list.append(fragment);
  refreshStageTools();
}
async function playPath(filePath, options = {}) {
  const index = items.findIndex((item) => item.path === filePath);
  if (index < 0) return;
  const item = items[index];
  if (currentPath && currentPath !== item.path) saveResumePosition(currentPosition(), currentDuration());
  hideSeekPreview(); isSeeking = false;
  clearComparison(); resetZoom();
  if (currentUrl && currentUrl.startsWith("blob:")) URL.revokeObjectURL(currentUrl);
  currentUrl = "";
  currentItem = item; currentPath = item.path;
  if (!queue.includes(item.path)) queue.push(item.path);
  syncQueueIndex();
  abLoop = { a: null, b: null }; syncAbLoop();
  state.recent = [item.path, ...(state.recent || []).filter((path) => path !== item.path)].slice(0, 30);
  const resumeAt = options.resume === false ? 0 : resumePositionFor(item);
  persist();
  $("#trackTitle").textContent = item.name;
  const visiblePath = item.realPath || item.streamUrl || item.file?.webkitRelativePath || item.file?.name || "Local media";
  $("#trackPath").textContent = visiblePath;
  $("#trackPath").title = visiblePath;
  $("#copyPathButton").disabled = !visiblePath || visiblePath === "Local media";
  const mediaIcon = item.kind === "audio" ? "music" : "video";
  for (const node of [$(".track-art"), $(".sidebar-art")]) { node.dataset.icon = mediaIcon; node.innerHTML = ICONS[mediaIcon]; }
  $("#sidebarTrack").textContent = item.name;
  $("#sidebarTrackType").textContent = `${item.kind === "audio" ? "AUDIO" : "VIDEO"} · ${item.extension}`;
  $("#mediaTypeBadge").textContent = item.extension;
  $("#emptyState").classList.add("hidden");
  $("#playbackError").classList.add("hidden");
  $("#externalPlayback").classList.add("hidden");
  $("#stageMode").textContent = "LOADING";
  renderQueue();
  stopMpvPoll();
  const browserElement = item.kind === "audio" ? audio : video;
  const otherElement = item.kind === "audio" ? video : audio;
  video.classList.toggle("active", item.kind === "video");
  otherElement.pause(); otherElement.removeAttribute("src"); otherElement.load();
  if (mode === "mpv" && API) await API.mpvCommand("stop").catch(() => {});
  const htmlSupported = item.streamUrl && item.extension === "M3U8" && !canPlayInBrowser(item, browserElement) ? false
    : item.file ? item.kind === "audio" || item.kind === "video" : canPlayInBrowser(item, browserElement);
  if (!htmlSupported && API && (item.realPath || item.streamUrl)) {
    try {
      mode = "mpv";
      mpvEofHandled = false;
      video.classList.remove("active"); videoSplit.classList.remove("active"); video.pause(); video.removeAttribute("src");
      $("#stageTools").classList.add("hidden");
      $("#mediaStage").classList.add("has-video");
      $("#visualizer").classList.toggle("hidden", item.kind !== "audio" || !state.ambient);
      $("#externalPlayback").classList.toggle("hidden", item.kind !== "video");
      await API.mpvOpen(item.realPath || item.streamUrl, state);
      await API.mpvCommand("volume-max", state.volumeBoost);
      await API.mpvCommand("volume", state.volume);
      await API.mpvCommand("speed", state.speed);
      if (resumeAt > 0) await API.mpvCommand("seek", resumeAt).catch(() => {});
      setPausedState(false);
      startMpvPoll();
      if (item.kind === "video") API.mpvTracks().then(renderMpvTracks).catch(() => {});
      return;
    } catch (error) {
      mode = "idle";
      $("#externalPlayback").classList.add("hidden");
      showError(error.message || "The playback engine could not open that file.");
      return;
    }
  }
  mode = item.kind;
  $("#mediaStage").classList.toggle("has-video", item.kind === "video");
  $("#visualizer").classList.toggle("hidden", item.kind !== "audio" || !state.ambient);
  $("#externalPlayback").classList.add("hidden");
  videoSplit.classList.toggle("active", item.kind === "video");
  refreshStageTools();
  browserElement.classList.add("active");
  browserElement.onloadedmetadata = () => {
    if (resumeAt > 0 && Number.isFinite(browserElement.duration) && resumeAt < browserElement.duration - 2) {
      try { browserElement.currentTime = resumeAt; } catch {}
    }
    updateProgress(browserElement.currentTime, browserElement.duration);
    if (item.kind === "video") { refreshHtmlTracks(); applyAspectRatio(); applySubtitleDelay(); }
  };
  browserElement.onended = endedPlayback;
  browserElement.ontimeupdate = () => updateProgress(browserElement.currentTime, browserElement.duration);
  browserElement.onerror = () => {
    if (API && (item.realPath || item.streamUrl)) {
      mode = "idle";
      playPathExternalFallback(item);
    } else if (item.streamUrl) showError(tr("That stream could not be played."));
    else showError("This browser preview cannot decode this media format.");
  };
  browserElement.playbackRate = Number(state.speed) || 1;
  loadMediaElement(browserElement, item);
  try {
    await initAudioGraph(browserElement);
    await browserElement.play();
    setPausedState(false);
  } catch (error) {
    if (error.name === "NotAllowedError") notify("Press play to start audio");
    else showError(`Could not play this file: ${error.message}`);
  }
}
async function playPathExternalFallback(item) {
  try {
    mode = "mpv";
    mpvEofHandled = false;
    clearComparison(); resetZoom();
    videoSplit.classList.remove("active");
    $("#stageTools").classList.add("hidden");
    video.classList.remove("active");
    $("#externalPlayback").classList.toggle("hidden", item.kind !== "video");
    $("#visualizer").classList.toggle("hidden", item.kind !== "audio" || !state.ambient);
    await API.mpvOpen(item.realPath || item.streamUrl, state);
    await API.mpvCommand("volume", state.volume);
    const resumeAt = resumePositionFor(item);
    if (resumeAt > 0) await API.mpvCommand("seek", resumeAt).catch(() => {});
    startMpvPoll();
    setPausedState(false);
  } catch (error) { showError(item.streamUrl ? tr("That stream could not be played.") : error.message); }
}
function currentPosition() {
  if (mode === "video") return video.currentTime || 0;
  if (mode === "audio") return audio.currentTime || 0;
  return lastPosition;
}
function currentDuration() {
  const element = mode === "video" ? video : mode === "audio" ? audio : null;
  return element && Number.isFinite(element.duration) && element.duration > 0 ? element.duration : lastDuration;
}
function stopPlayback() {
  if (currentPath) saveResumePosition(currentPosition(), currentDuration());
  abLoop = { a: null, b: null }; syncAbLoop();
  stopMpvPoll(); hideSeekPreview(); isSeeking = false;
  mpvEofHandled = false;
  seekPreviewGeneration++; seekPreviewUrl = ""; seekPreviewCache.clear(); seekPreviewBusy = false;
  seekPreviewVideo.removeAttribute("src"); seekPreviewVideo.load();
  clearComparison(); resetZoom();
  videoSplit.classList.remove("active"); $("#stageTools").classList.add("hidden");
  video.pause(); audio.pause(); video.classList.remove("active");
  video.removeAttribute("src"); audio.removeAttribute("src"); video.load(); audio.load();
  if (mode === "mpv" && API) API.mpvCommand("stop").catch(() => {});
  if (currentUrl?.startsWith("blob:")) URL.revokeObjectURL(currentUrl);
  currentUrl = ""; currentItem = null; currentPath = ""; mode = "idle"; syncQueueIndex();
  $("#trackTitle").textContent = tr("Nothing playing");
  $("#trackPath").textContent = tr("Your music and videos, together");
  $("#sidebarTrack").textContent = tr("Nothing playing"); $("#sidebarTrackType").textContent = tr("Your library");
  $(".track-art").dataset.icon = "music"; $(".track-art").innerHTML = ICONS.music;
  $(".sidebar-art").dataset.icon = "music"; $(".sidebar-art").innerHTML = ICONS.music;
  $("#trackPath").title = tr("Your music and videos, together");
  $("#copyPathButton").disabled = true;
  $("#mediaTypeBadge").textContent = "READY";
  $("#emptyState").classList.remove("hidden"); $("#externalPlayback").classList.add("hidden");
  $("#mediaStage").classList.remove("has-video"); $("#visualizer").classList.remove("hidden");
  $("#stageMode").textContent = "READY"; updateProgress(0, 0); renderQueue();
}
function togglePlay() {
  if (mode === "idle") { const first = queueItems()[0] || items[0]; if (first) playPath(first.path); else chooseFiles(); return; }
  const paused = $("#playButton").dataset.paused === "true";
  if (mode === "mpv" && API) API.mpvCommand(paused ? "play" : "pause").catch((e) => showError(e.message));
  else {
    const element = mode === "audio" ? audio : video;
    if (paused) element.play().catch(() => {});
    else element.pause();
  }
  setPausedState(!paused);
  if (!paused) saveResumePosition(currentPosition(), currentDuration());
}
function nextIndex(direction = 1) {
  const length = queue.length;
  if (!length) return -1;
  if (state.shuffle && length > 1 && direction > 0) {
    let index = Math.floor(Math.random() * length);
    if (index === queueIndex) index = (index + 1) % length;
    return index;
  }
  if (queueIndex < 0) return direction > 0 ? 0 : length - 1;
  return (queueIndex + direction + length) % length;
}
function endedPlayback() {
  if (currentPath && state.resumePositions) { delete state.resumePositions[currentPath]; persist(); }
  if (state.repeat === 2 && currentPath) { playPath(currentPath, { resume: false }); return; }
  if (!queue.length) { setPausedState(true); return; }
  const atEnd = !state.shuffle && queueIndex >= queue.length - 1;
  if (atEnd && state.repeat !== 1) { setPausedState(true); updateProgress(lastDuration, lastDuration); return; }
  const next = queue[nextIndex(1)];
  if (next) playPath(next);
}
function playNext(direction = 1) {
  if (!queue.length) return;
  // Previous restarts the current track first, like every other player.
  if (direction < 0 && mode !== "idle" && lastPosition > 3) { seekTo(0); return; }
  const next = queue[nextIndex(direction)];
  if (next) playPath(next);
}
function seekTo(seconds) {
  const value = Math.max(0, Number(seconds) || 0);
  if (mode === "mpv" && API) API.mpvCommand("seek", value).catch(() => {});
  else if (mode === "audio") audio.currentTime = value;
  else if (mode === "video") {
    video.currentTime = value;
    if (videoSplit.classList.contains("split-visible")) compareVideo.currentTime = value;
  }
  lastPosition = value;
  saveResumePosition(value, lastDuration);
}
function syncSpeedControl() {
  const label = `${Number(state.speed)}×`;
  $("#speedSelect").value = String(state.speed);
  $("#speedLabel").textContent = label;
  $("#speedButton").setAttribute("aria-label", `Playback speed ${label}`);
  $$("#speedMenu [data-speed]").forEach((button) => {
    const selected = Number(button.dataset.speed) === Number(state.speed);
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-checked", String(selected));
  });
}
function closeSpeedMenu() {
  $("#speedMenu").classList.add("hidden");
  $("#speedButton").setAttribute("aria-expanded", "false");
}
function setSpeed(value) {
  state.speed = Math.max(.25, Math.min(3, Number(value) || 1));
  syncSpeedControl();
  closeSpeedMenu();
  if (mode === "mpv" && API) API.mpvCommand("speed", state.speed).catch(() => {});
  else applyAudioSettings(mode === "audio" ? audio : video);
  if (videoSplit.classList.contains("split-visible")) compareVideo.playbackRate = state.speed;
  persist(); notify(`Speed ${state.speed}×`);
}
function cycleRepeat() {
  state.repeat = (state.repeat + 1) % 3;
  $("#repeatButton").classList.toggle("selected", state.repeat > 0);
  $("#repeatButton").setAttribute("aria-pressed", String(state.repeat > 0));
  $("#repeatOneBadge").classList.toggle("hidden", state.repeat !== 2);
  $("#repeatButton").title = ["Repeat off", "Repeat queue", "Repeat one"][state.repeat];
  persist(); notify(["Repeat off", "Repeat queue", "Repeat one"][state.repeat]);
}
function toggleShuffle() {
  state.shuffle = !state.shuffle;
  $("#shuffleButton").classList.toggle("selected", state.shuffle);
  $("#shuffleButton").setAttribute("aria-pressed", String(state.shuffle));
  persist(); notify(state.shuffle ? "Shuffle on" : "Shuffle off");
}
function toggleMute() {
  if (state.volume > 0) { state.lastVolume = state.volume; setVolume(0); }
  else setVolume(Math.max(1, Number(state.lastVolume) || 80));
}
const THEME_IDS = ["dark", "light", "system"];
function applyTheme(theme = state.theme) {
  const selected = THEME_IDS.includes(theme) ? theme : "dark";
  state.theme = selected;
  const resolved = selected === "system"
    ? (typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark")
    : selected;
  document.documentElement.dataset.theme = resolved;
  $$(".theme-card").forEach((card) => {
    const active = card.dataset.themeChoice === selected;
    card.classList.toggle("selected", active);
    card.setAttribute("aria-pressed", String(active));
  });
}
function setTheme(theme) {
  applyTheme(theme);
  persist();
}
function applyMotionPreference() {
  const preferenceEnabled = state.smoothAnimations !== false;
  state.smoothAnimations = preferenceEnabled;
  const systemPrefersLessMotion = typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const enabled = preferenceEnabled && !systemPrefersLessMotion;
  document.documentElement.classList.toggle("motion-off", !enabled);
  const button = $("#motionSwitch");
  button.setAttribute("aria-checked", String(preferenceEnabled));
  button.classList.toggle("on", preferenceEnabled);
  if (enabled && !visualizerFrame) visualizerFrame = requestAnimationFrame(drawVisualizer);
  else if (!enabled && visualizerFrame) {
    if (typeof cancelAnimationFrame === "function") cancelAnimationFrame(visualizerFrame);
    visualizerFrame = 0;
    if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
}
function toggleSmoothAnimations() {
  state.smoothAnimations = !state.smoothAnimations;
  applyMotionPreference();
  persist();
}
async function syncAdminSetting() {
  const row = $("#adminSetting");
  if (!API || typeof API.platform !== "function") { row.classList.add("hidden"); return; }
  try {
    const platform = await API.platform();
    if (platform !== "win32" || typeof API.isAdmin !== "function") { row.classList.add("hidden"); return; }
    row.classList.remove("hidden");
    state.isAdmin = Boolean(await API.isAdmin());
    const button = $("#adminSwitch");
    button.setAttribute("aria-checked", String(state.isAdmin));
    button.classList.toggle("on", state.isAdmin);
    button.disabled = state.isAdmin || adminElevationPending;
    $("#adminSettingLabel").textContent = tr(state.isAdmin ? "Running as administrator" : "Start as administrator");
  } catch { row.classList.add("hidden"); }
}
async function requestAdminElevation() {
  if (!API || typeof API.restartAsAdmin !== "function" || adminElevationPending || state.isAdmin) return;
  adminElevationPending = true;
  $("#adminSwitch").disabled = true;
  $("#adminDescription").textContent = tr("Restarting with administrator access…");
  try { await API.restartAsAdmin(); }
  catch (error) {
    notify(error.message || "Administrator access was not granted.", true);
    adminElevationPending = false;
    await syncAdminSetting();
    $("#adminDescription").textContent = tr("Windows only · restarts the app with elevated access.");
  }
}
function syncSettings() {
  $("#languageSelect").value = state.language;
  applyUiSize(state.uiSize);
  const resumeSwitch = $("#resumeSwitch");
  resumeSwitch.setAttribute("aria-checked", String(state.resumePlayback !== false));
  resumeSwitch.classList.toggle("on", state.resumePlayback !== false);
  applyEqPreset();
  applyAspectRatio();
  syncDelayControls();
  syncAbLoop();
  applyTheme(state.theme);
  applyMotionPreference();
  syncAdminSetting();
  $("#sortSelect").value = state.librarySort || "recent";
  syncSpeedControl();
  $("#shuffleButton").classList.toggle("selected", state.shuffle);
  $("#shuffleButton").setAttribute("aria-pressed", String(state.shuffle));
  $("#repeatButton").classList.toggle("selected", state.repeat > 0);
  $("#repeatButton").setAttribute("aria-pressed", String(state.repeat > 0));
  $("#repeatOneBadge").classList.toggle("hidden", state.repeat !== 2);
  $("#repeatButton").title = ["Repeat off", "Repeat queue", "Repeat one"][state.repeat];
  syncPlaybackOptions();
  setVolume(state.volume, false);
  localize();
}
function saveSettings() { persist(); }
function openSettings() { syncSettings(); $("#settingsOverlay").classList.remove("hidden"); $("#closeSettings").focus(); }
function closeSettings() { $("#settingsOverlay").classList.add("hidden"); $("#settingsButton").focus(); }
function showError(message) {
  $("#playbackError").textContent = String(message || "Playback failed.");
  $("#playbackError").classList.remove("hidden");
  notify(String(message || "Playback failed."), true);
}
function setPage(page) {
  selectedPage = page;
  $("#playerPage").classList.toggle("hidden", page !== "player");
  $("#libraryPage").classList.toggle("hidden", page !== "library");
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.page === page));
  localize();
}
function openTrackMenu(button, tracks, kind) {
  const menu = $("#trackMenu"); menu.replaceChildren();
  if (kind === "sub") {
    const off = document.createElement("button"); off.textContent = "Subtitles off"; off.addEventListener("click", () => selectTrack(kind, null)); menu.append(off);
  }
  tracks.forEach((track, index) => {
    const entry = document.createElement("button");
    entry.textContent = track.label || track.title || `${kind === "sub" ? "Subtitle" : "Audio"} ${index + 1}`;
    if (track.selected || (mode !== "mpv" && track.mode === "showing")) entry.classList.add("selected");
    entry.addEventListener("click", () => selectTrack(kind, track)); menu.append(entry);
  });
  const rect = button.getBoundingClientRect();
  menu.style.left = `${Math.min(rect.left, window.innerWidth - 205)}px`;
  menu.style.top = `${Math.max(8, rect.top - menu.offsetHeight - 10)}px`;
  menu.classList.remove("hidden");
  requestAnimationFrame(() => { menu.style.top = `${Math.max(8, rect.top - menu.offsetHeight - 8)}px`; });
}
async function selectTrack(kind, track) {
  $("#trackMenu").classList.add("hidden");
  if (mode === "mpv" && API) {
    const id = track ? Number(track.id) : null;
    await API.mpvCommand(kind === "sub" ? "sid" : "aid", id).catch((e) => showError(e.message));
  } else if (kind === "sub") {
    for (const textTrack of video.textTracks) textTrack.mode = track && textTrack === track.ref ? "showing" : "disabled";
  }
}
function refreshHtmlTracks() {
  const tracks = [...video.textTracks].map((track, i) => ({ id: i, label: track.label || track.language || `Subtitle ${i + 1}`, mode: track.mode, ref: track }));
  $("#subtitleButton").classList.toggle("hidden", tracks.length === 0 || !state.annotations);
  $("#subtitleButton").onclick = (event) => openTrackMenu(event.currentTarget, tracks, "sub");
}
function renderMpvTracks(tracks) {
  const audioTracks = tracks.filter((track) => track.type === "audio");
  const subtitleTracks = tracks.filter((track) => track.type === "sub");
  $("#audioTracksButton").classList.toggle("hidden", audioTracks.length < 2);
  $("#subtitleButton").classList.toggle("hidden", !state.annotations || subtitleTracks.length === 0);
  $("#audioTracksButton").onclick = (event) => openTrackMenu(event.currentTarget, audioTracks, "audio");
  $("#subtitleButton").onclick = (event) => openTrackMenu(event.currentTarget, subtitleTracks, "sub");
}
function updateScale() {
  const scale = Math.max(.75, Math.min(1.15, window.innerWidth / 1280, window.innerHeight / 800));
  document.documentElement.style.setProperty("--scale", scale.toFixed(3));
}
function drawVisualizer(timestamp = 0) {
  visualizerFrame = 0;
  if (!state.smoothAnimations) return;
  visualizerFrame = requestAnimationFrame(drawVisualizer);
  if (timestamp - lastVisualFrame < 32) return;
  lastVisualFrame = timestamp;
  const bounds = canvas.getBoundingClientRect();
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(bounds.width * ratio) || canvas.height !== Math.round(bounds.height * ratio)) {
    canvas.width = Math.round(bounds.width * ratio); canvas.height = Math.round(bounds.height * ratio);
  }
  if (!bounds.width || !bounds.height || canvas.classList.contains("hidden")) return;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, bounds.width, bounds.height);
  const active = mode === "audio" && $("#playButton").dataset.paused !== "true";
  const cx = bounds.width / 2, cy = bounds.height / 2;
  const scale = Math.min(1, bounds.width / 500, bounds.height / 350);
  const time = timestamp / 1000;
  const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "139,92,246";
  const pulse = active ? (Math.sin(time * 2.2) + 1) / 2 : (Math.sin(time * .65) + 1) / 2 * .25;
  const glow = ctx.createRadialGradient(cx, cy, 30 * scale, cx, cy, 230 * scale);
  glow.addColorStop(0, `rgba(${accent},${.10 + pulse * .07})`); glow.addColorStop(1, `rgba(${accent},0)`);
  ctx.fillStyle = glow; ctx.fillRect(0, 0, bounds.width, bounds.height);
  const width = 6 * scale, gap = 5 * scale, count = Math.max(12, Math.floor((bounds.width - 80) / (width + gap)));
  let frequency = null;
  if (active && analyser) {
    frequency = new Uint8Array(analyser.frequencyBinCount);
    try { analyser.getByteFrequencyData(frequency); } catch { frequency = null; }
    if (frequency && !frequency.some((value) => value > 0)) frequency = null;
  }
  for (let i = 0; i < count; i++) {
    const wave = frequency
      ? Math.min(1, frequency[Math.floor(Math.pow(i / count, 1.6) * frequency.length * .72)] / 200)
      : Math.abs(Math.sin(time * (active ? 2.8 : .7) + i * .51) * .56 + Math.cos(time * 1.3 + i * .29) * .44);
    const h = (4 + wave * (active ? 34 : 13)) * scale;
    const x = cx - (count * (width + gap)) / 2 + i * (width + gap);
    ctx.fillStyle = `rgba(${accent},${.12 + wave * .32})`;
    ctx.beginPath(); ctx.roundRect(x, bounds.height - 24 * scale - h, width, h, width / 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(cx, cy, (52 + pulse * 2) * scale, 0, Math.PI * 2); ctx.fillStyle = `rgba(${accent},.13)`; ctx.fill();
}
function formatBytes(bytes) {
  const value = Number(bytes) || 0;
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  if (value >= 1024) return `${Math.round(value / 1024)} KB`;
  return `${value} B`;
}
function showUpdateProgress(progress) {
  const wrap = $("#updateProgress");
  if (!wrap) return;
  if (!progress || progress.phase === "error") { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  const percent = progress.percent === null || progress.percent === undefined
    ? null : Math.max(0, Math.min(100, Number(progress.percent) || 0));
  $("#updateProgressFill").style.width = percent === null ? "35%" : `${percent}%`;
  $("#updateProgressFill").classList.toggle("indeterminate", percent === null);
  const label = $("#updateProgressLabel");
  if (progress.phase === "installing") label.textContent = tr("Installing silently… Lumen will relaunch.");
  else if (progress.phase === "ready") label.textContent = `${tr("Update ready")} · 100% · ${formatBytes(progress.received)}`;
  else label.textContent = `${tr("Downloading update…")} ${percent === null ? "" : `${percent}% · `}${formatBytes(progress.received)}${progress.total ? ` / ${formatBytes(progress.total)}` : ""}`;
}
async function checkForUpdates() {
  const status = $("#updateStatus"); status.className = "update-status"; status.textContent = tr("Checking for updates…");
  $("#downloadUpdateButton").classList.add("hidden");
  showUpdateProgress(null);
  try {
    if (!API) throw new Error("Open the installed desktop app to check for releases.");
    const result = await API.checkUpdate();
    if (result.current) {
      status.textContent = `${tr("You have the latest version")} · v${result.version}`; status.classList.add("ok");
      updateRelease = null; return;
    }
    updateRelease = result.release;
    updateRelease.manual = Boolean(result.manual);
    status.textContent = `${tr("Update available")} · v${updateRelease.version} · ${updateRelease.assetName}${updateRelease.assetSize ? ` · ${formatBytes(updateRelease.assetSize)}` : ""}`;
    const button = $("#downloadUpdateButton");
    button.classList.remove("hidden");
    button.textContent = tr(result.manual ? "Open release page" : "Download update");
    const link = document.createElement("button"); link.className = "track-link"; link.textContent = tr("Release notes");
    link.addEventListener("click", () => API.openExternal(updateRelease.pageUrl));
    status.append(" ", link);
    if (state.autoUpdate !== false && !result.manual) await downloadUpdate();
  } catch (error) {
    status.textContent = error.message || "Could not check for updates."; status.classList.add("error");
  }
}
async function downloadUpdate() {
  if (!API || !updateRelease) return;
  const button = $("#downloadUpdateButton");
  button.disabled = true;
  button.textContent = tr("Downloading update…");
  $("#updateStatus").className = "update-status";
  $("#updateStatus").textContent = `${tr("Downloading update…")} ${updateRelease.assetName}`;
  showUpdateProgress({ phase: "downloading", received: 0, total: updateRelease.assetSize || 0, percent: 0 });
  try {
    updateDownloaded = await API.downloadUpdate(updateRelease);
    showUpdateProgress({ phase: "ready", received: updateDownloaded.size || updateRelease.assetSize || 0, percent: 100 });
    $("#updateStatus").textContent = `${tr("Update downloaded and verified. Install it silently and relaunch Lumen.")} · v${updateDownloaded.version}`;
    $("#updateStatus").className = "update-status ok";
    button.textContent = tr("Install now & relaunch");
    notify(`Lumen v${updateDownloaded.version} is ready to install`);
  } catch (error) {
    showUpdateProgress(null);
    $("#updateStatus").textContent = error.message || "Update download failed.";
    $("#updateStatus").className = "update-status error";
    button.textContent = tr("Download update");
  } finally {
    button.disabled = false;
  }
}
async function installDownloadedUpdate() {
  if (!API || !updateDownloaded) return downloadUpdate();
  const button = $("#downloadUpdateButton");
  button.disabled = true;
  $("#updateStatus").className = "update-status";
  $("#updateStatus").textContent = tr("Installing silently… Lumen will relaunch.");
  showUpdateProgress({ phase: "installing", percent: 100 });
  try {
    await API.applyUpdate(updateDownloaded);
    $("#updateStatus").textContent = tr("Installing silently… Lumen will relaunch.");
  } catch (error) {
    showUpdateProgress(null);
    $("#updateStatus").textContent = error.message || "Could not install the update.";
    $("#updateStatus").className = "update-status error";
    button.disabled = false;
  }
}
function toggleAutoUpdates() {
  state.autoUpdate = state.autoUpdate === false;
  $("#autoUpdateSwitch").setAttribute("aria-checked", String(state.autoUpdate));
  $("#autoUpdateSwitch").classList.toggle("on", state.autoUpdate);
  persist();
  if (state.autoUpdate && updateRelease && !updateDownloaded) downloadUpdate();
}


// ---- VLC-style features: resume, A-B loop, snapshot, aspect, EQ, delays,
// recent media, playlists, interface size. Functionality like VLC, Lumen look.
const EQ_FREQUENCIES = [60, 230, 910, 3600, 14000];
const EQ_PRESETS = {
  flat: [0, 0, 0, 0, 0],
  bass: [7, 5, 1, 0, 1],
  vocal: [-2, 1, 5, 4, 1],
  treble: [0, 0, 1, 4, 7],
  night: [3, 2, 0, -2, -4]
};
const ASPECT_RATIOS = ["auto", "16:9", "4:3", "21:9", "fill"];
function resumePositionFor(item) {
  if (!state.resumePlayback || !item) return 0;
  const saved = state.resumePositions?.[item.path];
  const position = Number(saved?.position) || 0;
  const duration = Number(saved?.duration) || Number(itemMeta(item).duration) || 0;
  if (position < 10) return 0;
  if (duration && position > duration - 15 && position > duration * 0.92) return 0;
  return position;
}
function saveResumePosition(position, duration) {
  if (!currentPath || !state.resumePlayback) return;
  const pos = Number(position) || 0;
  const dur = Number(duration) || 0;
  state.resumePositions = state.resumePositions || {};
  if (pos < 10 || (dur && pos > dur - 15 && pos > dur * 0.92)) delete state.resumePositions[currentPath];
  else state.resumePositions[currentPath] = { position: pos, duration: dur };
  persist();
}
function syncAbLoop() {
  const button = $("#abLoopButton");
  const label = $("#abLoopLabel");
  if (!button || !label) return;
  const active = abLoop.a !== null;
  button.classList.toggle("active", active);
  button.setAttribute("aria-pressed", String(active));
  label.textContent = abLoop.a === null ? tr("A-B loop")
    : abLoop.b === null ? `A ${prettyTime(abLoop.a)} · B?`
    : `A-B ${prettyTime(abLoop.a)}–${prettyTime(abLoop.b)}`;
}
async function cycleAbLoop() {
  if (mode === "idle" || !currentItem) { notify(tr("Play something first, then set A and B points.")); return; }
  const position = currentPosition();
  if (abLoop.a === null) {
    abLoop = { a: position, b: null };
    notify(`${tr("Set A point")}: ${prettyTime(abLoop.a)}`);
  } else if (abLoop.b === null) {
    if (position <= abLoop.a + 0.5) { notify(tr("B must be after A. Keep playing, then press again."), true); return; }
    abLoop.b = position;
    notify(`${tr("A-B loop")} ${prettyTime(abLoop.a)}–${prettyTime(abLoop.b)}`);
  } else {
    abLoop = { a: null, b: null };
    notify(tr("Clear A-B loop"));
  }
  syncAbLoop();
  if (mode === "mpv" && API) {
    await API.mpvCommand("ab-loop", { a: abLoop.a, b: abLoop.b }).catch(() => {});
  }
}
async function takeSnapshot() {
  if (!currentItem || currentItem.kind !== "video" || mode === "idle") {
    notify(tr("Play a video first, then take a snapshot."), true);
    return "";
  }
  try {
    let savedPath = "";
    if (mode === "mpv" && API) {
      savedPath = await API.mpvSnapshot(currentItem.name);
    } else if (video.videoWidth && video.videoHeight) {
      const canvasEl = document.createElement("canvas");
      canvasEl.width = video.videoWidth;
      canvasEl.height = video.videoHeight;
      canvasEl.getContext("2d").drawImage(video, 0, 0);
      const dataUrl = canvasEl.toDataURL("image/png");
      if (API?.saveSnapshot) savedPath = await API.saveSnapshot(dataUrl, currentItem.name);
      else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${currentItem.name} snapshot.png`;
        link.click();
        savedPath = link.download;
      }
    } else {
      notify(tr("The video frame is not ready yet."), true);
      return "";
    }
    notify(`${tr("Snapshot saved")}: ${savedPath}`);
    return savedPath;
  } catch (error) {
    notify(error.message || tr("Snapshot failed."), true);
    return "";
  }
}
function applyAspectRatio() {
  const ratio = state.aspectRatio || "auto";
  const label = $("#aspectLabel");
  if (label) label.textContent = `${tr("Aspect")}: ${ratio === "auto" ? tr("Auto") : ratio === "fill" ? tr("Fill") : ratio}`;
  const select = $("#aspectSelect");
  if (select) select.value = ratio;
  for (const element of [video, compareVideo]) {
    if (!element) continue;
    element.dataset.aspect = ratio;
    if (ratio === "auto") {
      element.style.aspectRatio = "";
      element.style.objectFit = "contain";
      element.style.width = "100%";
      element.style.height = "100%";
    } else if (ratio === "fill") {
      element.style.aspectRatio = "";
      element.style.objectFit = "cover";
      element.style.width = "100%";
      element.style.height = "100%";
    } else {
      const [w, h] = ratio.split(":").map(Number);
      const stage = $("#mediaStage").getBoundingClientRect();
      element.style.aspectRatio = `${w} / ${h}`;
      element.style.objectFit = "fill";
      if (stage.width && stage.height && w / h > stage.width / stage.height) {
        element.style.width = "100%"; element.style.height = "auto";
      } else {
        element.style.width = "auto"; element.style.height = "100%";
      }
    }
  }
  if (mode === "mpv" && API) API.mpvCommand("aspect", ratio).catch(() => {});
}
function setAspectRatio(ratio) {
  state.aspectRatio = ASPECT_RATIOS.includes(ratio) ? ratio : "auto";
  applyAspectRatio();
  persist();
}
function cycleAspectRatio() {
  const index = ASPECT_RATIOS.indexOf(state.aspectRatio || "auto");
  setAspectRatio(ASPECT_RATIOS[(index + 1) % ASPECT_RATIOS.length]);
  notify(`${tr("Aspect ratio")}: ${state.aspectRatio}`);
}
function applyEqPreset() {
  const select = $("#eqSelect");
  if (select) select.value = state.eqPreset || "flat";
  applyAudioSettings(mode === "audio" ? audio : video);
}
function setEqPreset(preset) {
  state.eqPreset = EQ_PRESETS[preset] ? preset : "flat";
  applyEqPreset();
  persist();
}
function syncDelayControls() {
  const audioValue = $("#audioDelayValue");
  const subtitleValue = $("#subtitleDelayValue");
  if (audioValue) audioValue.textContent = `${Number(state.audioDelay) || 0} ms`;
  if (subtitleValue) subtitleValue.textContent = `${Number(state.subtitleDelay) || 0} ms`;
}
function setAudioDelay(ms) {
  state.audioDelay = Math.max(-2000, Math.min(2000, Math.round(Number(ms) || 0)));
  syncDelayControls();
  if (mode === "mpv" && API) API.mpvCommand("audio-delay", state.audioDelay).catch(() => {});
  else applyAudioSettings(mode === "audio" ? audio : video);
  persist();
}
const subtitleCueOriginals = new WeakMap();
function applySubtitleDelay() {
  const shift = (Number(state.subtitleDelay) || 0) / 1000;
  try {
    for (const track of video.textTracks || []) {
      if (!track.cues) continue;
      for (const cue of track.cues) {
        if (!subtitleCueOriginals.has(cue)) {
          subtitleCueOriginals.set(cue, { start: cue.startTime, end: cue.endTime });
        }
        const original = subtitleCueOriginals.get(cue);
        cue.startTime = Math.max(0, original.start + shift);
        cue.endTime = Math.max(cue.startTime + 0.1, original.end + shift);
      }
    }
  } catch {}
  if (mode === "mpv" && API) API.mpvCommand("sub-delay", state.subtitleDelay).catch(() => {});
}
function setSubtitleDelay(ms) {
  state.subtitleDelay = Math.max(-2000, Math.min(2000, Math.round(Number(ms) || 0)));
  syncDelayControls();
  applySubtitleDelay();
  persist();
}
function applyUiSize(size = state.uiSize) {
  state.uiSize = ["small", "normal", "large"].includes(size) ? size : "small";
  document.documentElement.dataset.uiSize = state.uiSize;
  $$("#uiSizeControl [data-ui-size]").forEach((button) => {
    const active = button.dataset.uiSize === state.uiSize;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}
function setUiSize(size) {
  applyUiSize(size);
  persist();
  requestAnimationFrame(() => { updateScale(); applyAspectRatio(); });
}
function recentItems() {
  return (state.recent || []).map((path) => items.find((item) => item.path === path) || itemForPath(path)).filter(Boolean);
}
function clearRecent() {
  state.recent = [];
  persist(true);
  notify(tr("Recent media cleared"));
}
function buildPlaylistM3u(list) {
  const lines = ["#EXTM3U"];
  for (const item of list) {
    const duration = Math.round(Number(itemMeta(item).duration) || -1) || -1;
    lines.push(`#EXTINF:${duration},${item.name}`);
    lines.push(item.streamUrl || item.realPath || item.path);
  }
  return lines.join("\n") + "\n";
}
function parsePlaylistM3u(text) {
  const entries = [];
  for (const rawLine of String(text || "").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    entries.push(line);
  }
  return entries;
}
async function savePlaylist() {
  const list = queueItems().length ? queueItems() : items;
  if (!list.length) { notify(tr("Add media first, then save a playlist."), true); return ""; }
  const content = buildPlaylistM3u(list);
  try {
    let savedPath = "";
    if (API?.savePlaylist) savedPath = await API.savePlaylist(content);
    else {
      const blob = new Blob([content], { type: "audio/x-mpegurl" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "Lumen Playlist.m3u";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
      savedPath = link.download;
    }
    if (savedPath) notify(`${tr("Playlist saved")}: ${savedPath}`);
    return savedPath;
  } catch (error) {
    notify(error.message || tr("Playlist could not be saved."), true);
    return "";
  }
}
function loadPlaylistText(text) {
  const entries = parsePlaylistM3u(text);
  const paths = [];
  const urls = [];
  for (const entry of entries) {
    if (/^https?:\/\//i.test(entry)) urls.push(entry);
    else if (/^file:\/\//i.test(entry)) {
      try { paths.push(decodeURIComponent(new URL(entry).pathname)); } catch {}
    } else paths.push(entry);
  }
  const all = [...paths, ...urls];
  if (!all.length) { notify(tr("That playlist has no media in it."), true); return 0; }
  addPaths(all);
  const loaded = all.map((entry) => items.find((item) => item.path === entry)).filter(Boolean);
  if (loaded.length) {
    queue = loaded.map((item) => item.path);
    syncQueueIndex();
    renderQueue();
    persist(true);
    setPage("player");
    playPath(loaded[0].path);
    notify(`${tr("Playlist loaded")}: ${loaded.length} ${tr("items")}`);
  }
  return loaded.length;
}
async function copyText(text, message) {
  try {
    if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
    else {
      const temporary = document.createElement("textarea");
      temporary.value = text;
      temporary.setAttribute("readonly", "");
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";
      document.body.append(temporary);
      temporary.select();
      const copied = document.execCommand?.("copy");
      temporary.remove();
      if (!copied) throw new Error("Clipboard access is unavailable.");
    }
    if (message) notify(message);
    return true;
  } catch {
    notify(tr("Could not copy."), true);
    return false;
  }
}
function openStreamDialog() {
  $("#streamOverlay").classList.remove("hidden");
  const input = $("#streamUrlInput");
  input.value = "";
  setTimeout(() => input.focus(), 30);
}
function closeStreamDialog() {
  $("#streamOverlay").classList.add("hidden");
}

function wireEvents() {
  $("#libraryAddFiles").onclick = chooseFiles;
  $("#libraryEmptyAdd").onclick = chooseFiles;
  $("#libraryAddFolder").onclick = chooseFolder;
  $("#emptyLibraryButton").onclick = () => setPage("library");
  $("#queueLibraryButton").onclick = () => setPage("library");
  $("#settingsButton").onclick = openSettings;
  $("#closeSettings").onclick = closeSettings;
  $("#doneSettings").onclick = closeSettings;
  $("#settingsOverlay").addEventListener("click", (event) => { if (event.target === $("#settingsOverlay")) closeSettings(); });
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => setPage(button.dataset.page)));
  $("#playButton").onclick = togglePlay;
  $("#previousButton").onclick = () => playNext(-1);
  $("#nextButton").onclick = () => playNext(1);
  $("#shuffleButton").onclick = toggleShuffle;
  $("#repeatButton").onclick = cycleRepeat;
  $("#muteButton").onclick = toggleMute;
  $("#copyPathButton").onclick = async () => {
    const path = currentItem?.realPath || currentItem?.file?.webkitRelativePath || currentItem?.file?.name;
    if (!path) return;
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(path);
      else {
        const temporary = document.createElement("textarea");
        temporary.value = path; temporary.setAttribute("readonly", "");
        temporary.style.position = "fixed"; temporary.style.opacity = "0";
        document.body.append(temporary); temporary.select();
        const copied = document.execCommand?.("copy"); temporary.remove();
        if (!copied) throw new Error("Clipboard access is unavailable.");
      }
      notify("File path copied");
    } catch { notify("Could not copy the file path", true); }
  };
  for (const element of [audio, video]) {
    element.addEventListener("play", () => { if (element === (mode === "audio" ? audio : video)) setPausedState(false); });
    element.addEventListener("pause", () => { if (element === (mode === "audio" ? audio : video) && mode !== "idle") setPausedState(true); });
  }
  $("#ambientButton").onclick = () => togglePlaybackOption("ambient");
  $("#boostButton").onclick = () => togglePlaybackOption("volumeBoost");
  $("#stableButton").onclick = () => togglePlaybackOption("stableVolume");
  $("#ambientSwitch").onclick = () => togglePlaybackOption("ambient");
  $("#boostSwitch").onclick = () => togglePlaybackOption("volumeBoost");
  $("#stableSwitch").onclick = () => togglePlaybackOption("stableVolume");
  $("#annotationsSwitch").onclick = () => togglePlaybackOption("annotations");
  $("#abLoopButton").onclick = () => cycleAbLoop();
  $("#snapshotButton").onclick = () => takeSnapshot();
  $("#aspectButton").onclick = () => cycleAspectRatio();
  $$("#uiSizeControl [data-ui-size]").forEach((button) => button.addEventListener("click", () => setUiSize(button.dataset.uiSize)));
  $("#resumeSwitch").onclick = () => {
    state.resumePlayback = state.resumePlayback === false;
    if (!state.resumePlayback) state.resumePositions = {};
    syncSettings(); persist();
  };
  $("#eqSelect").addEventListener("change", (event) => setEqPreset(event.target.value));
  $("#aspectSelect").addEventListener("change", (event) => setAspectRatio(event.target.value));
  $("#audioDelayMinus").onclick = () => setAudioDelay((Number(state.audioDelay) || 0) - 50);
  $("#audioDelayPlus").onclick = () => setAudioDelay((Number(state.audioDelay) || 0) + 50);
  $("#subtitleDelayMinus").onclick = () => setSubtitleDelay((Number(state.subtitleDelay) || 0) - 50);
  $("#subtitleDelayPlus").onclick = () => setSubtitleDelay((Number(state.subtitleDelay) || 0) + 50);
  $("#clearRecentButton").onclick = clearRecent;
  $("#savePlaylistButton").onclick = () => savePlaylist();
  $("#loadPlaylistButton").onclick = () => $("#playlistFileInput").click();
  $("#streamButton").onclick = openStreamDialog;
  $("#closeStream").onclick = closeStreamDialog;
  $("#cancelStream").onclick = closeStreamDialog;
  $("#streamOverlay").addEventListener("click", (event) => { if (event.target === $("#streamOverlay")) closeStreamDialog(); });
  const submitStream = async () => {
    const value = $("#streamUrlInput").value.trim();
    let url = null;
    try { url = new URL(value); } catch {}
    if (!url || !/^https?:$/.test(url.protocol)) { notify(tr("Enter a valid http(s) stream link."), true); return; }
    closeStreamDialog();
    const added = await importMedia({ urls: [url.href] }, { forcePlay: true });
    if (!added) {
      const existing = items.find((item) => item.path === url.href);
      if (existing) { setPage("player"); playPath(existing.path); }
    }
  };
  $("#playStreamButton").onclick = submitStream;
  $("#streamUrlInput").addEventListener("keydown", (event) => {
    if (event.key === "Enter") { event.preventDefault(); submitStream(); }
    if (event.key === "Escape") closeStreamDialog();
  });
  $("#playlistFileInput").addEventListener("change", async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try { loadPlaylistText(await file.text()); }
    catch { notify(tr("That playlist could not be read."), true); }
  });
  $("#recentButton").onclick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    openContextMenu(rect.left, rect.bottom + 6, recentMenuItems());
  };
  $("#playlistButton").onclick = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    openContextMenu(rect.left, rect.bottom + 6, [
      { id: "save-playlist", label: tr("Save playlist"), icon: "download", action: () => savePlaylist() },
      { id: "load-playlist", label: tr("Load playlist"), icon: "folderPlus", action: () => $("#playlistFileInput").click() }
    ]);
  };
  $("#speedButton").onclick = () => {
    const open = $("#speedMenu").classList.toggle("hidden") === false;
    $("#speedButton").setAttribute("aria-expanded", String(open));
    if (open) $(`#speedMenu [data-speed="${state.speed}"]`)?.focus();
  };
  $$("#speedMenu [data-speed]").forEach((button) => button.addEventListener("click", () => setSpeed(button.dataset.speed)));
  $("#zoomInButton").onclick = () => setZoom(zoomScale + .25);
  $("#zoomOutButton").onclick = () => setZoom(zoomScale - .25);
  $("#zoomResetButton").onclick = resetZoom;
  $("#splitButton").onclick = toggleSplitView;
  $("#compareSelect").addEventListener("change", (event) => loadComparison(event.target.value));
  $("#pipButton").onclick = async () => {
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else if (mode === "video" && video.requestPictureInPicture) await video.requestPictureInPicture();
    } catch (error) { notify(`Picture in picture unavailable: ${error.message || "not supported for this video"}`, true); }
  };
  $("#fullscreenButton").onclick = async () => {
    try {
      if (mode === "mpv" && API) await API.mpvCommand("fullscreen");
      else if (document.fullscreenElement) await document.exitFullscreen();
      else if (video.classList.contains("active") && video.requestFullscreen) await video.requestFullscreen();
      else await $("#mediaStage").requestFullscreen();
    } catch (error) { notify(`Fullscreen unavailable: ${error.message || "this window does not support fullscreen"}`, true); }
  };
  document.addEventListener("fullscreenchange", () => {
    const active = Boolean(document.fullscreenElement);
    $("#fullscreenButton").setAttribute("aria-label", active ? "Exit fullscreen" : "Fullscreen");
    $("#fullscreenButton").title = active ? "Exit fullscreen" : "Fullscreen";
  });
  $("#focusExternalButton").onclick = () => { if (API && mode === "mpv") API.mpvCommand("fullscreen").catch(() => {}); };
  seekPreviewVideo.addEventListener("seeked", captureSeekPreviewFrame);
  seekSlider.addEventListener("pointerenter", (event) => showSeekPreviewAt(event.clientX));
  seekSlider.addEventListener("pointermove", (event) => showSeekPreviewAt(event.clientX));
  seekSlider.addEventListener("pointerdown", (event) => { isSeeking = true; showSeekPreviewAt(event.clientX); });
  seekSlider.addEventListener("pointerleave", () => { if (!isSeeking) hideSeekPreview(); });
  seekSlider.addEventListener("blur", () => { if (!isSeeking) hideSeekPreview(); });
  seekSlider.addEventListener("input", () => {
    isSeeking = true;
    $("#currentTime").textContent = prettyTime(Number(seekSlider.value) / 10);
    const duration = lastDuration || Number(video.duration) || Number(audio.duration) || 0;
    const ratio = duration ? Math.max(0, Math.min(1, Number(seekSlider.value) / 10 / duration)) : 0;
    seekSlider.style.setProperty("--range", `${ratio * 100}%`);
    const rect = seekSlider.getBoundingClientRect();
    showSeekPreviewAt(rect.left + ratio * rect.width);
  });
  seekSlider.addEventListener("change", () => {
    seekTo(Number(seekSlider.value) / 10);
    isSeeking = false;
    hideSeekPreview();
  });
  volumeSlider.addEventListener("input", () => setVolume(volumeSlider.value));
  $("#librarySearch").addEventListener("input", renderLibrary);
  $("#typeFilter").addEventListener("change", renderLibrary);
  $("#sortSelect").addEventListener("change", () => { state.librarySort = $("#sortSelect").value; persist(); renderLibrary(); });
  const setLibraryLayout = (layout) => { state.libraryView = layout; persist(); renderLibrary(); };
  $("#libraryPosterView").addEventListener("click", () => setLibraryLayout("poster"));
  $("#libraryGridView").addEventListener("click", () => setLibraryLayout("grid"));
  $("#libraryListView").addEventListener("click", () => setLibraryLayout("list"));
  $("#libraryCompactView").addEventListener("click", () => setLibraryLayout("compact"));
  $("#libraryLayoutSelect").addEventListener("change", (event) => setLibraryLayout(event.target.value));
  $("#languageSelect").addEventListener("change", (event) => { state.language = event.target.value; localize(); persist(); });
  $$("#themeGrid [data-theme-choice]").forEach((button) => button.addEventListener("click", () => setTheme(button.dataset.themeChoice)));
  $("#motionSwitch").onclick = toggleSmoothAnimations;
  $("#adminSwitch").onclick = requestAdminElevation;
  if (typeof window.matchMedia === "function") {
    const systemTheme = window.matchMedia("(prefers-color-scheme: light)");
    systemTheme.addEventListener?.("change", () => { if (state.theme === "system") applyTheme("system"); });
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    reducedMotion.addEventListener?.("change", applyMotionPreference);
  }
  $("#checkUpdatesButton").onclick = checkForUpdates;
  $("#downloadUpdateButton").onclick = () => {
    if (updateDownloaded) installDownloadedUpdate();
    else if (updateRelease?.manual && API) API.openExternal(updateRelease.pageUrl).catch(() => {});
    else downloadUpdate();
  };
  $("#autoUpdateSwitch").onclick = toggleAutoUpdates;

  $("#browserFileInput").addEventListener("change", (event) => {
    const files = [...event.target.files];
    const paths = files.map((file) => file.webkitRelativePath || file.name);
    addPaths(paths, files);
    if (files[0]) playPath(`browser://${files[0].webkitRelativePath || files[0].name}`);
    event.target.value = "";
  });
  $("#browserFolderInput").addEventListener("change", (event) => {
    const files = [...event.target.files];
    const paths = files.map((file) => file.webkitRelativePath || file.name);
    addPaths(paths, files);
    if (files[0] && mode === "idle") playPath(`browser://${files[0].webkitRelativePath || files[0].name}`);
    event.target.value = "";
  });
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#trackMenu") && !event.target.closest("#audioTracksButton") && !event.target.closest("#subtitleButton")) $("#trackMenu").classList.add("hidden");
    if (!event.target.closest("#speedControl")) closeSpeedMenu();
  });
  document.addEventListener("wheel", (event) => {
    if (event.target.closest("#volumeControl")) {
      event.preventDefault();
      const delta = event.deltaY || event.deltaX;
      if (!delta) return;
      const steps = event.deltaMode === 1 ? Math.max(1, Math.round(Math.abs(delta))) : Math.max(1, Math.round(Math.abs(delta) / 100));
      setVolume(state.volume + (delta < 0 ? 4 : -4) * steps);
      return;
    }
    if (event.ctrlKey && mode === "video" && video.contains(event.target)) {
      event.preventDefault(); setZoom(zoomScale + (event.deltaY < 0 ? .12 : -.12)); return;
    }
    if (!event.target.closest("#mediaStage") || event.target.closest("input,select,button")) return;
    event.preventDefault(); setVolume(state.volume + (event.deltaY < 0 ? 4 : -4));
  }, { passive: false });

  const stage = $("#mediaStage");
  stage.addEventListener("pointerdown", (event) => {
    if (mode !== "video" || !video.contains(event.target) || (event.pointerType === "mouse" && event.button !== 0)) return;
    event.preventDefault();
    pointerMap.set(event.pointerId, { x: event.clientX, y: event.clientY });
    try { event.target.setPointerCapture(event.pointerId); } catch {}
    if (pointerMap.size === 2) {
      const points = [...pointerMap.values()];
      pinchDistance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
    }
  });
  stage.addEventListener("pointermove", (event) => {
    const previous = pointerMap.get(event.pointerId);
    if (!previous) return;
    pointerMap.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointerMap.size >= 2) {
      const points = [...pointerMap.values()];
      const distance = Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y);
      if (pinchDistance > 0 && distance > 0) setZoom(zoomScale * distance / pinchDistance);
      pinchDistance = distance;
    } else if (zoomScale > 1) {
      panX += event.clientX - previous.x;
      panY += event.clientY - previous.y;
      constrainPan();
    }
  });
  const releasePointer = (event) => { pointerMap.delete(event.pointerId); pinchDistance = 0; };
  stage.addEventListener("pointerup", releasePointer);
  stage.addEventListener("pointercancel", releasePointer);


// ---- Paste / drop import (VLC-style: Ctrl+V files, paths, stream links) ----
function parsePastedMedia(text) {
  const paths = [];
  const urls = [];
  const push = (list, value) => { if (value && !list.includes(value)) list.push(value); };
  const classify = (rawToken) => {
    let token = String(rawToken || "").trim();
    if (!token || token.startsWith("#")) return;
    if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith("'") && token.endsWith("'"))) {
      token = token.slice(1, -1).trim();
    }
    if (!token) return;
    if (/^https?:\/\//i.test(token)) {
      try { push(urls, new URL(token).href); } catch {}
      return;
    }
    if (/^file:\/\//i.test(token)) {
      try {
        const url = new URL(token);
        const decoded = decodeURIComponent(url.pathname);
        if (url.hostname && url.hostname !== "localhost") push(paths, `\\\\${url.hostname}${decoded.replaceAll("/", "\\")}`);
        else if (/^\/[a-zA-Z]:/.test(decoded)) push(paths, decoded.slice(1));
        else push(paths, decoded);
      } catch {}
      return;
    }
    const looksLikePath =
      /^[a-zA-Z]:[\\/]/.test(token) || token.startsWith("\\\\") ||
      token.startsWith("/") || token.startsWith("~/") || token.startsWith("./") || token.startsWith("../") ||
      /\.[a-zA-Z0-9]{2,5}$/.test(token);
    if (looksLikePath) push(paths, token.startsWith("~/") ? token : token);
  };
  for (const line of String(text || "").split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    // Several quoted paths on one line: "C:\\My Music\\a.mp3" "D:\\b.mp4"
    const quoted = [...trimmed.matchAll(/"([^"]+)"|'([^']+)'/g)].map((m) => m[1] || m[2]);
    if (quoted.length > 1 || (quoted.length === 1 && trimmed.startsWith(quoted[0].length ? trimmed[0] : ""))) {
      quoted.forEach(classify);
      const rest = trimmed.replace(/"[^"]+"|'[^']+'/g, "").trim();
      if (rest) classify(rest);
    } else classify(trimmed);
  }
  return { paths, urls };
}
async function importMedia({ files = [], paths = [], urls = [] } = {}, { playFirst = true, forcePlay = false } = {}) {
  const mediaFiles = [];
  const browserFiles = [];
  for (const file of files) {
    const filePath = API ? API.pathForFile(file) : "";
    if (!API || !filePath) {
      mediaFiles.push(file.webkitRelativePath || file.name);
      browserFiles.push(file);
      continue;
    }
    const probe = itemForPath(filePath);
    if (isKnownMedia(probe)) mediaFiles.push(filePath);
    else { try { mediaFiles.push(...await API.scanFolder(filePath)); } catch {} }
  }
  for (const entry of paths) {
    const probe = itemForPath(entry);
    if (isKnownMedia(probe)) mediaFiles.push(entry);
    else if (API) { try { mediaFiles.push(...await API.scanFolder(entry)); } catch {} }
  }
  for (const url of urls) mediaFiles.push(url);
  if (!mediaFiles.length) return 0;
  const added = addPaths(mediaFiles, browserFiles);
  const first = mediaFiles
    .map((entry) => items.find((item) => item.path === entry || item.path === `browser://${entry}`))
    .find(Boolean);
  if (first && playFirst && (forcePlay || mode === "idle")) { setPage("player"); playPath(first.path); }
  else if (added && !first) setPage("library");
  return added;
}
function isEditableTarget(target) {
  return Boolean(target?.closest?.("input, textarea, select, [contenteditable='true']"));
}
async function handlePaste(event) {
  if (isEditableTarget(event.target)) return; // normal text paste in search/settings
  if (!$("#settingsOverlay").classList.contains("hidden")) return;
  const data = event.clipboardData;
  const files = [...(data?.files || [])];
  const uriList = data?.getData?.("text/uri-list") || "";
  const text = data?.getData?.("text/plain") || data?.getData?.("text") || "";
  const parsed = parsePastedMedia(uriList || text);
  if (!files.length && !parsed.paths.length && !parsed.urls.length && API?.clipboardFiles) {
    // OS file copy (Explorer/Finder) may not surface as paste files/text.
    try {
      const clipPaths = await API.clipboardFiles();
      if (clipPaths?.length) parsed.paths.push(...clipPaths);
    } catch {}
  }
  if (!files.length && !parsed.paths.length && !parsed.urls.length) {
    if (text.trim() || uriList.trim()) notify(tr("No supported media in what you pasted."), true);
    return;
  }
  event.preventDefault();
  const added = await importMedia({ files, paths: parsed.paths, urls: parsed.urls }, { forcePlay: true });
  if (!added && !files.length) {
    // Everything was already in the library: still play the first pasted item.
    const firstPath = parsed.urls[0] || parsed.paths[0];
    const existing = items.find((item) => item.path === firstPath);
    if (existing) { setPage("player"); playPath(existing.path); }
    else notify(tr("No supported media in what you pasted."), true);
  }
}


  // ---- Right-click context menus (browser-like, media-sensible) ----
  let contextSubmenuEl = null;
  function closeContextSubmenu() {
    contextSubmenuEl?.remove();
    contextSubmenuEl = null;
  }
  function closeContextMenu() {
    $("#contextMenu").classList.add("hidden");
    $("#contextMenu").replaceChildren();
    closeContextSubmenu();
  }
  function contextItemButton(item, parentMenu) {
    if (item.separator) {
      const sep = document.createElement("div");
      sep.className = "context-separator";
      return sep;
    }
    if (item.heading) {
      const heading = document.createElement("div");
      heading.className = "context-heading";
      heading.textContent = item.heading;
      return heading;
    }
    const button = document.createElement("button");
    button.type = "button";
    button.className = `context-item${item.checked ? " checked" : ""}${item.danger ? " danger" : ""}`;
    button.dataset.menuId = item.id || "";
    button.setAttribute("role", item.checked !== undefined ? "menuitemcheckbox" : "menuitem");
    if (item.checked !== undefined) button.setAttribute("aria-checked", String(Boolean(item.checked)));
    button.disabled = Boolean(item.disabled);
    const check = document.createElement("span");
    check.className = "ctx-check";
    check.innerHTML = ICONS.check;
    const icon = document.createElement("span");
    icon.className = "ctx-icon";
    icon.innerHTML = ICONS[item.icon] || "";
    const label = document.createElement("span");
    label.className = "ctx-label";
    label.textContent = item.label;
    button.append(check, icon, label);
    if (item.shortcut) {
      const shortcut = document.createElement("span");
      shortcut.className = "ctx-shortcut";
      shortcut.textContent = item.shortcut;
      button.append(shortcut);
    }
    if (item.submenu) {
      const arrow = document.createElement("span");
      arrow.className = "ctx-arrow";
      arrow.textContent = "›";
      button.append(arrow);
      button.setAttribute("aria-haspopup", "menu");
      const openSub = () => openContextSubmenu(button, item.submenu);
      button.addEventListener("mouseenter", openSub);
      button.addEventListener("click", (event) => { event.stopPropagation(); openSub(); });
      button.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); openSub(); contextSubmenuEl?.querySelector(".context-item:not(:disabled)")?.focus(); }
      });
    } else {
      button.addEventListener("mouseenter", () => { if (parentMenu === $("#contextMenu")) closeContextSubmenu(); });
      button.addEventListener("click", () => {
        closeContextMenu();
        if (item.action) item.action();
      });
    }
    return button;
  }
  function placeMenu(menu, x, y) {
    menu.classList.remove("hidden");
    const rect = menu.getBoundingClientRect();
    const left = Math.max(8, Math.min(x, window.innerWidth - rect.width - 8));
    const top = Math.max(8, Math.min(y, window.innerHeight - rect.height - 8));
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;
  }
  function openContextMenu(x, y, menuItems) {
    const menu = $("#contextMenu");
    closeContextSubmenu();
    menu.replaceChildren(...menuItems.map((item) => contextItemButton(item, menu)));
    placeMenu(menu, x, y);
    menu.querySelector(".context-item:not(:disabled)")?.focus();
  }
  function openContextSubmenu(anchor, submenuItems) {
    closeContextSubmenu();
    const submenu = document.createElement("div");
    submenu.className = "context-submenu";
    submenu.setAttribute("role", "menu");
    submenu.replaceChildren(...submenuItems.map((item) => contextItemButton(item, submenu)));
    document.body.append(submenu);
    contextSubmenuEl = submenu;
    const anchorRect = anchor.getBoundingClientRect();
    const rect = submenu.getBoundingClientRect();
    let left = anchorRect.right + 4;
    if (left + rect.width > window.innerWidth - 8) left = anchorRect.left - rect.width - 4;
    const top = Math.max(8, Math.min(anchorRect.top - 6, window.innerHeight - rect.height - 8));
    submenu.style.left = `${Math.max(8, left)}px`;
    submenu.style.top = `${top}px`;
  }
  function recentMenuItems() {
    const recent = recentItems();
    if (!recent.length) return [{ id: "recent-empty", label: tr("No recent media"), icon: "history", disabled: true }];
    return [
      ...recent.slice(0, 12).map((item) => ({
        id: `recent-${item.path}`,
        label: item.name,
        icon: item.kind === "audio" ? "music" : "video",
        action: () => {
          if (!items.some((entry) => entry.path === item.path)) addPaths([item.path]);
          setPage("player");
          playPath(item.path);
        }
      })),
      { separator: true },
      { id: "clear-recent", label: tr("Clear recent"), icon: "trash", danger: true, action: clearRecent }
    ];
  }
  function sortMenuItems() {
    const sorts = [
      ["recent", "Recently added"], ["name-asc", "Name A–Z"], ["name-desc", "Name Z–A"],
      ["type", "Media type"], ["size-desc", "Largest first"], ["size-asc", "Smallest first"],
      ["duration-desc", "Longest first"], ["modified-desc", "Recently modified"]
    ];
    return sorts.map(([value, label]) => ({
      id: `sort-${value}`, label: tr(label), icon: "sort",
      checked: (state.librarySort || "recent") === value,
      action: () => {
        state.librarySort = value;
        $("#sortSelect").value = value;
        persist(); renderLibrary();
      }
    }));
  }
  function libraryItemMenu(item) {
    const isStream = Boolean(item.streamUrl);
    return [
      { heading: item.name },
      { id: "play", label: tr("Play"), icon: "play", shortcut: "Space", action: () => { setPage("player"); playPath(item.path); } },
      { id: "play-next", label: tr("Play next"), icon: "next", action: () => { queueItemNext(item.path); notify(`${tr("Play next")}: ${item.name}`); } },
      { id: "add-queue", label: tr("Add to queue"), icon: "queue", disabled: queue.includes(item.path), action: () => addToQueue(item.path) },
      { separator: true },
      ...(isStream
        ? [{ id: "copy-link", label: tr("Copy link"), icon: "copy", action: () => copyText(item.streamUrl, tr("Link copied")) }]
        : [
            { id: "reveal", label: tr("Show in folder"), icon: "reveal", disabled: !API || !item.realPath, action: () => API?.revealFile(item.realPath).catch(() => {}) },
            { id: "copy-path", label: tr("Copy file path"), icon: "copy", action: () => copyText(item.realPath || item.path, tr("File path copied")) }
          ]),
      { id: "copy-title", label: tr("Copy title"), icon: "copy", action: () => copyText(item.name, tr("Title copied")) },
      { separator: true },
      { id: "remove-library", label: tr("Remove from library"), icon: "trash", danger: true, action: () => removeItem(items.indexOf(item)) }
    ];
  }
  function queueItemMenu(item, index) {
    const isStream = Boolean(item.streamUrl);
    return [
      { heading: item.name },
      { id: "play-now", label: tr("Play now"), icon: "play", action: () => playPath(item.path) },
      { id: "move-up", label: tr("Move up"), icon: "up", disabled: index <= 0, action: () => moveQueueItem(index, -1) },
      { id: "move-down", label: tr("Move down"), icon: "down", disabled: index >= queue.length - 1, action: () => moveQueueItem(index, 1) },
      { separator: true },
      ...(isStream
        ? [{ id: "copy-link", label: tr("Copy link"), icon: "copy", action: () => copyText(item.streamUrl, tr("Link copied")) }]
        : [
            { id: "reveal", label: tr("Show in folder"), icon: "reveal", disabled: !API || !item.realPath, action: () => API?.revealFile(item.realPath).catch(() => {}) },
            { id: "copy-path", label: tr("Copy file path"), icon: "copy", action: () => copyText(item.realPath || item.path, tr("File path copied")) }
          ]),
      { separator: true },
      { id: "remove-queue", label: tr("Remove from queue"), icon: "close", danger: true, action: () => removeFromQueue(index) }
    ];
  }
  function playerMenu() {
    const paused = $("#playButton").dataset.paused === "true";
    const isVideo = currentItem?.kind === "video";
    return [
      ...(currentItem ? [{ heading: currentItem.name }] : []),
      { id: "toggle-play", label: tr(paused || mode === "idle" ? "Play" : "Pause"), icon: paused || mode === "idle" ? "play" : "pause", shortcut: "Space", action: togglePlay },
      { id: "next", label: tr("Next"), icon: "next", shortcut: "N", disabled: !queue.length, action: () => playNext(1) },
      { id: "previous", label: tr("Previous"), icon: "previous", shortcut: "P", disabled: !queue.length, action: () => playNext(-1) },
      { separator: true },
      {
        id: "speed", label: tr("Playback speed"), icon: "activity",
        submenu: [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 3].map((value) => ({
          id: `speed-${value}`, label: `${value}×`, icon: "activity",
          checked: Number(state.speed) === value, action: () => setSpeed(value)
        }))
      },
      {
        id: "aspect", label: tr("Aspect ratio"), icon: "aspect", disabled: !isVideo,
        submenu: ASPECT_RATIOS.map((value) => ({
          id: `aspect-${value}`, label: value === "auto" ? tr("Auto") : value === "fill" ? tr("Fill") : value,
          icon: "aspect", checked: (state.aspectRatio || "auto") === value, action: () => setAspectRatio(value)
        }))
      },
      {
        id: "eq", label: tr("Equalizer"), icon: "level",
        submenu: Object.keys(EQ_PRESETS).map((value) => ({
          id: `eq-${value}`, label: tr({ flat: "Flat", bass: "Bass boost", vocal: "Vocal", treble: "Treble", night: "Night" }[value]),
          icon: "level", checked: (state.eqPreset || "flat") === value, action: () => setEqPreset(value)
        }))
      },
      { id: "audio-tracks", label: tr("Audio tracks"), icon: "audio", disabled: $("#audioTracksButton").classList.contains("hidden"), action: () => $("#audioTracksButton").click() },
      { id: "subtitles", label: tr("Subtitles"), icon: "captions", disabled: $("#subtitleButton").classList.contains("hidden"), action: () => $("#subtitleButton").click() },
      { separator: true },
      { id: "ab-loop", label: abLoop.a === null ? tr("Set A point") : abLoop.b === null ? tr("Set B point") : tr("Clear A-B loop"), icon: "abLoop", disabled: mode === "idle", action: () => cycleAbLoop() },
      { id: "snapshot", label: tr("Snapshot frame"), icon: "camera", disabled: !isVideo || mode === "idle", action: () => takeSnapshot() },
      { id: "zoom-reset", label: tr("Zoom reset"), icon: "search", disabled: zoomScale <= 1 && panX === 0 && panY === 0, action: resetZoom },
      { id: "split", label: tr("Split view"), icon: "split", disabled: mode !== "video", action: toggleSplitView },
      { id: "pip", label: tr("Picture in picture"), icon: "pip", disabled: $("#pipButton").classList.contains("hidden"), action: () => $("#pipButton").click() },
      { id: "fullscreen", label: tr("Fullscreen"), icon: "fullscreen", shortcut: "F", action: () => $("#fullscreenButton").click() },
      ...(currentItem ? [
        { separator: true },
        currentItem.streamUrl
          ? { id: "copy-link", label: tr("Copy link"), icon: "copy", action: () => copyText(currentItem.streamUrl, tr("Link copied")) }
          : { id: "reveal", label: tr("Show in folder"), icon: "reveal", disabled: !API || !currentItem.realPath, action: () => API?.revealFile(currentItem.realPath).catch(() => {}) },
        ...(currentItem.streamUrl ? [] : [{ id: "copy-path", label: tr("Copy file path"), icon: "copy", action: () => copyText(currentItem.realPath || currentItem.path, tr("File path copied")) }])
      ] : [])
    ];
  }
  function backgroundMenu() {
    return [
      { id: "add-files", label: tr("Add files"), icon: "filePlus", shortcut: IS_MAC_PLATFORM ? "⌘O" : "Ctrl+O", action: () => { setPage("library"); chooseFiles(); } },
      { id: "add-folder", label: tr("Add folder"), icon: "folderPlus", action: () => { setPage("library"); chooseFolder(); } },
      { id: "open-stream", label: tr("Open network stream"), icon: "stream", action: openStreamDialog },
      {
        id: "paste", label: tr("Paste"), icon: "copy", shortcut: IS_MAC_PLATFORM ? "⌘V" : "Ctrl+V",
        action: async () => {
          let text = "";
          try { text = await navigator.clipboard.readText(); } catch {}
          const parsed = parsePastedMedia(text);
          if (!parsed.paths.length && !parsed.urls.length && API?.clipboardFiles) {
            try { parsed.paths.push(...await API.clipboardFiles()); } catch {}
          }
          if (!parsed.paths.length && !parsed.urls.length) { notify(tr("No supported media in what you pasted."), true); return; }
          await importMedia({ paths: parsed.paths, urls: parsed.urls }, { forcePlay: true });
        }
      },
      { separator: true },
      { id: "recent", label: tr("Recent media"), icon: "history", submenu: recentMenuItems() },
      { id: "save-playlist", label: tr("Save playlist"), icon: "download", action: () => savePlaylist() },
      { id: "load-playlist", label: tr("Load playlist"), icon: "folderPlus", action: () => $("#playlistFileInput").click() },
      { separator: true },
      { id: "sort", label: tr("Sort by"), icon: "sort", submenu: sortMenuItems() },
      {
        id: "view", label: tr("View"), icon: "grid",
        submenu: [["poster", "Poster view", "poster"], ["grid", "Grid view", "grid"], ["list", "List view", "list"], ["compact", "Compact view", "compact"]].map(([value, label, icon]) => ({
          id: `view-${value}`, label: tr(label), icon,
          checked: (state.libraryView || "poster") === value,
          action: () => { state.libraryView = value; persist(); renderLibrary(); }
        }))
      },
      {
        id: "filter", label: tr("Filter"), icon: "search",
        submenu: [["all", "All media"], ["audio", "Audio"], ["video", "Video"]].map(([value, label]) => ({
          id: `filter-${value}`, label: tr(label), icon: value === "audio" ? "music" : value === "video" ? "video" : "library",
          checked: $("#typeFilter").value === value,
          action: () => { $("#typeFilter").value = value; setPage("library"); renderLibrary(); }
        }))
      },
      { separator: true },
      { id: "settings", label: tr("Settings"), icon: "settings", action: openSettings }
    ];
  }
  function settingsMenu() {
    return [
      {
        id: "theme", label: tr("Theme"), icon: "palette",
        submenu: [["dark", "Dark", "moon"], ["light", "Light", "sun"], ["system", "System", "monitor"]].map(([value, label, icon]) => ({
          id: `theme-${value}`, label: tr(label), icon, checked: state.theme === value, action: () => setTheme(value)
        }))
      },
      {
        id: "ui-size", label: tr("Interface size"), icon: "textSize",
        submenu: [["small", "Small"], ["normal", "Normal"], ["large", "Large"]].map(([value, label]) => ({
          id: `ui-size-${value}`, label: tr(label), icon: "textSize",
          checked: (state.uiSize || "small") === value, action: () => setUiSize(value)
        }))
      },
      { separator: true },
      { id: "close-settings", label: tr("Close settings"), icon: "close", shortcut: "Esc", action: closeSettings }
    ];
  }
  function textMenu(target) {
    const hasSelection = typeof target.selectionStart === "number" && target.selectionEnd > target.selectionStart;
    const insertText = (text) => {
      target.focus();
      if (typeof target.setRangeText === "function") {
        target.setRangeText(text, target.selectionStart ?? target.value.length, target.selectionEnd ?? target.value.length, "end");
      } else target.value += text;
      target.dispatchEvent(new Event("input", { bubbles: true }));
    };
    return [
      { id: "cut", label: tr("Cut"), icon: "copy", shortcut: IS_MAC_PLATFORM ? "⌘X" : "Ctrl+X", disabled: !hasSelection, action: () => { target.focus(); document.execCommand?.("cut"); } },
      { id: "copy", label: tr("Copy"), icon: "copy", shortcut: IS_MAC_PLATFORM ? "⌘C" : "Ctrl+C", disabled: !hasSelection, action: () => { target.focus(); document.execCommand?.("copy"); } },
      {
        id: "paste-text", label: tr("Paste"), icon: "copy", shortcut: IS_MAC_PLATFORM ? "⌘V" : "Ctrl+V",
        action: async () => {
          try { insertText(await navigator.clipboard.readText()); }
          catch { target.focus(); document.execCommand?.("paste"); }
        }
      },
      { separator: true },
      { id: "select-all", label: tr("Select all"), icon: "list", shortcut: IS_MAC_PLATFORM ? "⌘A" : "Ctrl+A", action: () => { target.focus(); target.select?.(); } }
    ];
  }
  document.addEventListener("contextmenu", (event) => {
    event.preventDefault();
    const target = event.target;
    let menuItems;
    const editable = target.closest?.("input, textarea, [contenteditable='true']");
    const libraryRow = target.closest?.(".library-row");
    const queueRow = target.closest?.(".queue-item");
    if (editable && editable.type !== "range") menuItems = textMenu(editable);
    else if (libraryRow?.dataset.path) {
      const item = items.find((entry) => entry.path === libraryRow.dataset.path);
      menuItems = item ? libraryItemMenu(item) : backgroundMenu();
    } else if (queueRow?.dataset.path) {
      const index = queue.indexOf(queueRow.dataset.path);
      const item = items.find((entry) => entry.path === queueRow.dataset.path);
      menuItems = item && index >= 0 ? queueItemMenu(item, index) : backgroundMenu();
    } else if (!$("#settingsOverlay").classList.contains("hidden") && target.closest?.("#settingsOverlay")) menuItems = settingsMenu();
    else if (target.closest?.("#mediaStage, .now-meta, .transport-card, .sidebar-now")) menuItems = playerMenu();
    else menuItems = backgroundMenu();
    openContextMenu(event.clientX, event.clientY, menuItems);
  });
  document.addEventListener("pointerdown", (event) => {
    if (!event.target.closest("#contextMenu, .context-submenu")) closeContextMenu();
  }, true);
  document.addEventListener("scroll", () => closeContextMenu(), true);
  window.addEventListener("blur", closeContextMenu);
  document.addEventListener("keydown", (event) => {
    const menu = $("#contextMenu");
    if (menu.classList.contains("hidden")) return;
    if (event.key === "Escape") { event.preventDefault(); closeContextMenu(); return; }
    if (!["ArrowDown", "ArrowUp", "ArrowLeft"].includes(event.key)) return;
    const activeMenu = contextSubmenuEl && contextSubmenuEl.contains(document.activeElement) ? contextSubmenuEl : menu;
    if (event.key === "ArrowLeft" && activeMenu === contextSubmenuEl) {
      event.preventDefault();
      closeContextSubmenu();
      menu.querySelector(".context-item:not(:disabled)")?.focus();
      return;
    }
    const buttons = [...activeMenu.querySelectorAll(".context-item:not(:disabled)")];
    if (!buttons.length) return;
    event.preventDefault();
    const index = buttons.indexOf(document.activeElement);
    const next = event.key === "ArrowDown"
      ? buttons[(index + 1) % buttons.length]
      : buttons[(index - 1 + buttons.length) % buttons.length];
    next.focus();
  }, true);


  window.addEventListener("resize", () => { updateScale(); constrainPan(); applyAspectRatio(); closeContextMenu(); });
  let dragDepth = 0;
  window.addEventListener("dragenter", (event) => {
    event.preventDefault();
    dragDepth++;
    $("#dropOverlay").classList.remove("hidden");
  });
  window.addEventListener("dragover", (event) => { event.preventDefault(); });
  window.addEventListener("dragleave", () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) $("#dropOverlay").classList.add("hidden");
  });
  window.addEventListener("drop", async (event) => {
    event.preventDefault();
    dragDepth = 0;
    $("#dropOverlay").classList.add("hidden");
    const files = [...(event.dataTransfer?.files || [])];
    const uriList = event.dataTransfer?.getData?.("text/uri-list") || "";
    const text = event.dataTransfer?.getData?.("text/plain") || "";
    const parsed = files.length ? { paths: [], urls: [] } : parsePastedMedia(uriList || text);
    if (!files.length && !parsed.paths.length && !parsed.urls.length) {
      if (text.trim() || uriList.trim()) notify(tr("No supported media in what you dropped."), true);
      return;
    }
    const added = await importMedia({ files, paths: parsed.paths, urls: parsed.urls });
    if (!added && mode !== "idle") setPage("library");
    else if (!added) notify(tr("No supported media in what you dropped."), true);
  });
  window.addEventListener("paste", (event) => { handlePaste(event).catch(() => {}); });
  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k" && $("#settingsOverlay").classList.contains("hidden")) {
      event.preventDefault();
      setPage("library");
      $("#librarySearch").focus();
      $("#librarySearch").select();
      return;
    }
    if (event.key === "Escape" && !$("#speedMenu").classList.contains("hidden")) { closeSpeedMenu(); $("#speedButton").focus(); return; }
    if (event.target.matches?.("input,textarea,select") || !$("#settingsOverlay").classList.contains("hidden")) {
      if (event.key === "Escape") closeSettings();
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") { event.preventDefault(); setPage("library"); chooseFiles(); }
    else if (event.code === "Space") { event.preventDefault(); togglePlay(); }
    else if (event.key === "ArrowRight") { event.preventDefault(); seekTo(Number(seekSlider.value) / 10 + 10); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); seekTo(Math.max(0, Number(seekSlider.value) / 10 - 10)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setVolume(state.volume + 5); }
    else if (event.key === "ArrowDown") { event.preventDefault(); setVolume(state.volume - 5); }
    else if (event.key.toLowerCase() === "m") toggleMute();
    else if (event.key.toLowerCase() === "f") $("#fullscreenButton").click();
    else if (event.key.toLowerCase() === "n") playNext(1);
    else if (event.key.toLowerCase() === "p") playNext(-1);
  });

  video.addEventListener("play", () => {
    if (mode === "video") {
      setPausedState(false);
      if (videoSplit.classList.contains("split-visible")) compareVideo.play().catch(() => {});
    }
  });
  video.addEventListener("pause", () => {
    if (mode === "video" && !video.ended) {
      setPausedState(true);
      compareVideo.pause();
    }
  });
  video.addEventListener("timeupdate", () => {
    if (videoSplit.classList.contains("split-visible") && Math.abs(compareVideo.currentTime - video.currentTime) > .35) {
      try { compareVideo.currentTime = video.currentTime; } catch {}
    }
  });
  audio.addEventListener("play", () => { if (mode === "audio") setPausedState(false); });
  audio.addEventListener("pause", () => { if (mode === "audio" && !audio.ended) setPausedState(true); });
}
async function initialize() {
  installIcons();
  updateScale();
  wireEvents();
  if (API) {
    try {
      state = { ...DEFAULTS, ...(await API.loadState()) };
      const paths = Array.isArray(state.library) ? state.library : [];
      items = paths.map((filePath) => itemForPath(filePath)).filter((item) => item.kind !== "unknown");
      $("#appVersion").textContent = `v${await API.version()}`;
      API.onPlaybackError((message) => showError(message));
    } catch { state = { ...DEFAULTS }; }
  } else {
    try {
      const saved = JSON.parse(localStorage.getItem("lumen-state") || "{}");
      state = { ...DEFAULTS, ...saved };
      items = (Array.isArray(state.library) ? state.library : []).map((filePath) => itemForPath(filePath)).filter((item) => item.kind !== "unknown");
    } catch { state = { ...DEFAULTS }; items = []; }
  }
  queue = Array.isArray(state.queue) && state.queue.length
    ? state.queue.filter((path) => items.some((item) => item.path === path))
    : items.map((item) => item.path);
  if (!queue.length && items.length) queue = items.map((item) => item.path);
  applyUiSize(state.uiSize);
  syncSettings(); renderQueue(); renderLibrary();
  refreshMetadata();
  if (API && typeof API.onOpenMedia === "function") {
    const openExternal = (files) => {
      if (!files?.length) return;
      addPaths(files);
      const item = items.find((entry) => files.includes(entry.path));
      if (item) { setPage("player"); playPath(item.path); }
    };
    API.onOpenMedia(openExternal);
    if (typeof API.pendingOpenFiles === "function") {
      API.pendingOpenFiles().then(openExternal).catch(() => {});
    }
  }
  if (API?.onUpdateProgress) API.onUpdateProgress(showUpdateProgress);
  if (API && state.autoUpdate !== false) checkForUpdates();
  else if (API) { $("#updateStatus").textContent = tr("Automatic updates are off. Use Check for updates any time."); }
  else { $("#updateStatus").textContent = "Update checks are available in the installed desktop app."; }
}

initialize();


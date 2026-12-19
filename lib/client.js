window.__ModuleLoader__.load({id:"dsh-whale-isle-wallpaper",factory:(require)=>{const hostReact=require("react");const assets={"anime-girl-2-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/anime-girl-2-sm.e7c812c17f44.webp","anime-girl-2.mp4":"plugins/dsh-whale-isle-wallpaper/assets/anime-girl-2.23e62ba6434e.mp4","anime-girl-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/anime-girl-sm.e3d9e941adae.webp","anime-girl.mp4":"plugins/dsh-whale-isle-wallpaper/assets/anime-girl.573c03e6dba8.mp4","anime-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/anime-sm.582e43efdabe.webp","anime.mp4":"plugins/dsh-whale-isle-wallpaper/assets/anime.c529ba8e4b47.mp4","background.mp4":"plugins/dsh-whale-isle-wallpaper/assets/background.354974316418.mp4","cartoon-3d-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/cartoon-3d-sm.c72afd6ac526.webp","cartoon-3d.mp4":"plugins/dsh-whale-isle-wallpaper/assets/cartoon-3d.4a7f3f0bd3e4.mp4","deepseek-q-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/deepseek-q-sm.5008feb46bf6.webp","deepseek-q.mp4":"plugins/dsh-whale-isle-wallpaper/assets/deepseek-q.91ed3de8caf9.mp4","deepseek-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/deepseek-sm.c8a7a7ff323a.webp","deepseek.jpg":"plugins/dsh-whale-isle-wallpaper/assets/deepseek.b16f79f8b575.jpg","fat-fish-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/fat-fish-sm.b03747ba2e94.webp","fat-fish.mp4":"plugins/dsh-whale-isle-wallpaper/assets/fat-fish.410c62934e43.mp4","genshin-blade-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/genshin-blade-sm.001ef80553b2.webp","genshin-blade.mp4":"plugins/dsh-whale-isle-wallpaper/assets/genshin-blade.c714e24a7e79.mp4","genshin-purple-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/genshin-purple-sm.51f00843080d.webp","genshin-purple.mp4":"plugins/dsh-whale-isle-wallpaper/assets/genshin-purple.d4ba617ece29.mp4","kitten-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/kitten-sm.33738e66f3c0.webp","kitten.mp4":"plugins/dsh-whale-isle-wallpaper/assets/kitten.33035f12474c.mp4","vocaloid-sm.webp":"plugins/dsh-whale-isle-wallpaper/assets/vocaloid-sm.86c89b9d8293.webp","vocaloid.mp4":"plugins/dsh-whale-isle-wallpaper/assets/vocaloid.74dd9ee46065.mp4","whale-logo.png":"plugins/dsh-whale-isle-wallpaper/assets/whale-logo.5887f73a2bea.png"};const resolveAsset=path=>require.asset(assets[path]);
"use strict";
var whaleGallery = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key3 of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key3) && key3 !== except)
          __defProp(to, key3, { get: () => from[key3], enumerable: !(desc = __getOwnPropDesc(from, key3)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/index.ts
  var index_exports = {};
  __export(index_exports, {
    apply: () => apply,
    inject: () => inject
  });

  // src/stars.css
  var stars_default = ".wg-stars {\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  pointer-events: none;\n  z-index: 1;\n}\n.wg-stars > i {\n  position: absolute;\n  display: block;\n  border-radius: 50%;\n  background: currentColor;\n  box-shadow:\n    0 0 6px currentColor,\n    0 0 16px currentColor;\n  opacity: 0.6;\n  animation: wg-float ease-in-out infinite alternate;\n}\n.wg-stars[data-motion='星芒'] > i:nth-child(5n)::before,\n.wg-stars[data-motion='星芒'] > i:nth-child(5n)::after {\n  content: '';\n  position: absolute;\n  left: -140%;\n  top: 35%;\n  height: 30%;\n  width: 380%;\n  border-radius: 100%;\n  background: currentColor;\n}\n.wg-stars[data-motion='星芒'] > i:nth-child(5n)::after {\n  transform: rotate(90deg);\n}\n.wg-stars[data-motion='光斑'] > i {\n  filter: blur(3px);\n  animation-name: wg-haze;\n}\n.wg-stars[data-motion='初雪'] > i {\n  animation: wg-snow linear infinite;\n}\n@keyframes wg-snow {\n  0% {\n    translate: -3vw -100vh;\n  }\n  100% {\n    translate: 3vw 100vh;\n  }\n}\n@keyframes wg-float {\n  0% {\n    translate: -6px 19px;\n    opacity: 0.13;\n  }\n  55% {\n    opacity: 0.92;\n  }\n  100% {\n    translate: 15px -30px;\n    opacity: 0.24;\n  }\n}\n@keyframes wg-haze {\n  0% {\n    translate: 16px 20px;\n    opacity: 0.06;\n  }\n  100% {\n    translate: -30px -45px;\n    opacity: 0.4;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .wg-stars > i {\n    animation: none !important;\n  }\n}\n";

  // src/host.css
  var host_default = ".whale-gallery-launch {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 9px;\n  margin: 3px 10px 5px;\n  flex: 1;\n  min-width: 28px;\n  min-height: 34px;\n  cursor: pointer;\n  border-radius: 9px;\n  background: transparent;\n  color: var(--dsw-alias-text-primary, inherit);\n  border: 0;\n  font: inherit;\n  font-weight: 500;\n  -webkit-app-region: no-drag;\n}\n.wg-retired {\n  display: none !important;\n}\n.whale-gallery-launch[data-wide='true'] {\n  justify-content: flex-start;\n  padding-inline: 12px;\n}\n.whale-gallery-launch[data-wide='false'] {\n  margin-inline: 0;\n  padding-inline: 0;\n}\n.whale-gallery-mark {\n  display: block;\n  flex: none;\n  width: 24px;\n  height: 24px;\n  object-fit: cover;\n  border: 1px solid #ffffffaa;\n  border-radius: 6px;\n  background: #fafdff;\n}\n.whale-gallery-launch:hover {\n  background: var(--dsw-alias-interactive-bg-hover, #8882);\n}\n[data-phase]:has(> .whale-gallery-wall[data-current]) {\n  isolation: isolate;\n}\n.whale-gallery-wall {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  overflow: hidden;\n  z-index: -1;\n  opacity: var(--wg-visible);\n  transition: opacity 0.2s;\n}\n.whale-gallery-wall > img,\n.whale-gallery-wall > video {\n  display: block;\n  position: absolute;\n  inset: calc(-2 * var(--wg-blur));\n  width: calc(100% + 4 * var(--wg-blur));\n  height: calc(100% + 4 * var(--wg-blur));\n  max-width: none;\n  object-fit: cover;\n  filter: blur(var(--wg-blur));\n}\n[data-phase='hero'] > .whale-gallery-wall:after {\n  content: '';\n  position: absolute;\n  inset: 0;\n  background: radial-gradient(ellipse 55% 25% at 50% 50%, var(--dsw-alias-bg-base) 0%, transparent 100%);\n  opacity: 0.43;\n}\n[data-phase='active'] > .whale-gallery-wall {\n  opacity: calc(var(--wg-visible) * 0.44);\n}\nbody[data-ds-dark-theme] [data-phase='active'] > .whale-gallery-wall {\n  opacity: calc(var(--wg-visible) * 0.37);\n}\n@media (prefers-reduced-motion: reduce) {\n  .whale-gallery-wall {\n    transition: none;\n  }\n}\n/*\n * One continuous image behind the grid and the left column. The Windows caption strip and the\n * native caption buttons both paint --dsw-specific-sidebar-fill, which Backdrop tints while the\n * full-window wallpaper is active.\n *\n * Electron draws the native titleBarOverlay colour *over* the page. When Backdrop hands DSH's\n * preload a translucent sidebar fill, forwarding that rgba colour to the native overlay tints the\n * caption buttons a second time and leaves a visible seam beside the web-painted caption strip.\n * DSH measures the overlay colour from a hidden probe span; neutralise just that probe while the\n * full-window wallpaper is active so the native overlay stays transparent and the tinted strip\n * underneath shows through unchanged. The probe's text colour (the caption symbol colour) is\n * deliberately left alone.\n */\nbody:has(.whale-gallery-wall[data-current][data-full]) > span[style*='--dsw-specific-sidebar-fill'] {\n  background-color: transparent !important;\n}\n/* One continuous image behind the grid and the left column. */\n:has(> .whale-gallery-wall[data-full][data-current]) {\n  isolation: isolate;\n  --wg-base: var(--dsw-alias-bg-base, #f8f9fc);\n}\n:has(> .whale-gallery-wall[data-full][data-current]) > :has(> [data-slot='sidebar']),\n:has(> .whale-gallery-wall[data-full][data-current]) > :has([data-slot='main']),\n:has(> .whale-gallery-wall[data-full][data-current])\n  :is([data-slot='sidebar'], [data-slot='main'], [data-phase='hero'], [data-phase='settling']) {\n  background: transparent !important;\n}\n:has(> .whale-gallery-wall[data-full][data-current]) [data-slot='sidebar'] > div {\n  background: color-mix(in srgb, var(--wg-base) 31%, transparent) !important;\n  backdrop-filter: blur(9px);\n  border-inline-end: 1px solid #ffffff33;\n}\n:has(> .whale-gallery-wall[data-full][data-current]) [data-phase='active'] {\n  background: color-mix(in srgb, var(--wg-base) 55%, transparent) !important;\n}\n/*\n * An active conversation normally fades the transcript into an opaque bg-base mask behind the\n * composer seat. Over the full-window wallpaper that strip reads as a black shadow below the\n * input. The active phase already carries a translucent tint, so let the wallpaper (and the\n * composer's own glass surface) show through instead of layering an opaque base on top.\n */\n:has(> .whale-gallery-wall[data-full][data-current]) [class*='composerSeat'] {\n  background: transparent !important;\n}\n/*\n * The Windows caption strip normally paints the opaque sidebar fill above the frame. With the\n * wallpaper behind it that solid tint reads as a dark shadow across the top of the window. Give\n * the strip the same light glass tint as the sidebar instead, so the wallpaper continues behind\n * the menu labels and native caption buttons.\n */\n:has(> .whale-gallery-wall[data-full][data-current])::before {\n  background: color-mix(in srgb, var(--wg-base) 31%, transparent) !important;\n  backdrop-filter: blur(9px);\n}\n/*\n * Windows rounds the content column (and a fullscreen right panel) into the opaque sidebar\n * fill. With the wallpaper showing through both translucent columns that corner exposes the\n * frame tint instead, leaving a visible arc against the sidebar. Square the junction while the\n * full-window wallpaper is active so the glass surfaces meet on one continuous edge.\n */\n:has(> .whale-gallery-wall[data-full][data-current]) > :has([data-slot='main']),\n:has(> .whale-gallery-wall[data-full][data-current])\n  [data-rightbar-col]\n  [data-sidebar-right-panel='fullscreen']\n  [data-dockkit-column='0'][data-dockkit-pane] {\n  border-radius: 0 !important;\n}\n:has(> .whale-gallery-wall[data-full][data-current]) [data-slot='sidebar'] [class*='scrollFade'] {\n  display: none !important;\n}\n";

  // src/library.ts
  var key = "dsh-whale-gallery:v1";
  var presets = [
    { id: "deepseek", name: "大肥鱼 DeepSeek", isVideo: false, width: 1920, height: 1080 },
    { id: "anime-girl", name: "二次元少女", isVideo: true, width: 2560, height: 1440 },
    { id: "fat-fish", name: "大肥鱼蓝瞳", isVideo: true, width: 720, height: 720 },
    { id: "deepseek-q", name: "DeepSeek Q版", isVideo: true, width: 3840, height: 2160 },
    { id: "cartoon-3d", name: "3D卡通", isVideo: true, width: 3840, height: 2160 },
    { id: "anime", name: "二次元", isVideo: true, width: 2854, height: 2160 },
    { id: "kitten", name: "小猫", isVideo: true, width: 3840, height: 2160 },
    { id: "anime-girl-2", name: "二次元少女2", isVideo: true, width: 2560, height: 1440 },
    { id: "genshin-blade", name: "原神 · 太刀 · 星空", isVideo: true, width: 3840, height: 2160 },
    { id: "genshin-purple", name: "剑 · 原神 · 紫色", isVideo: true, width: 3847, height: 2160 },
    { id: "vocaloid", name: "VOCALOID · 二次元", isVideo: true, width: 2560, height: 1440 }
  ];
  var builtins = presets.map(({ id, name, isVideo, width, height }) => ({
    id,
    presetId: id,
    name,
    thumbnail: resolveAsset(id + "-sm.webp"),
    // Preset media is streamed by the plugin server; DSH's asset route only serves images.
    source: new URL("whale-gallery/preset/" + id, document.baseURI).href,
    width,
    height,
    isVideo
  }));
  var intervals = [0, 1, 5, 15, 30, 60];
  function loadPreferences() {
    const defaults3 = {
      current: builtins[0]?.id ?? "",
      favorites: [],
      isEnabled: true,
      visibility: 66,
      blur: 0,
      interval: 0,
      isFull: true,
      isBackdropPaused: false,
      panelOpacity: 90
    };
    try {
      const data = JSON.parse(localStorage.getItem(key) ?? "null");
      if (!data || typeof data !== "object") return defaults3;
      if ("favorites" in data && Array.isArray(data.favorites))
        defaults3.favorites = data.favorites.filter((id) => typeof id === "string");
      if ("current" in data && typeof data.current === "string") defaults3.current = data.current;
      if ("isEnabled" in data && typeof data.isEnabled === "boolean") defaults3.isEnabled = data.isEnabled;
      if ("isFull" in data && typeof data.isFull === "boolean") defaults3.isFull = data.isFull;
      if ("isBackdropPaused" in data && typeof data.isBackdropPaused === "boolean")
        defaults3.isBackdropPaused = data.isBackdropPaused;
      if ("panelOpacity" in data && typeof data.panelOpacity === "number")
        defaults3.panelOpacity = Math.min(100, Math.max(0, data.panelOpacity));
      if ("visibility" in data && typeof data.visibility === "number")
        defaults3.visibility = Math.max(10, Math.min(100, data.visibility));
      if ("blur" in data && typeof data.blur === "number")
        defaults3.blur = Math.max(0, Math.min(20, data.blur));
      if ("interval" in data && typeof data.interval === "number" && intervals.includes(data.interval))
        defaults3.interval = data.interval;
    } catch {
    }
    return defaults3;
  }
  function savePreferences(value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  var catalog = "catalog";
  var media = "media";
  function openLibrary() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open("dsh-whale-gallery", 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore(catalog, { keyPath: "id" });
        request.result.createObjectStore(media);
      };
      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(request.error ?? new Error("壁纸库无法打开"));
      };
    });
  }
  function isLocalItem(value) {
    return typeof value === "object" && value !== null && "id" in value && typeof value.id === "string" && /^\d+(-\d+){3}$/.test(value.id) && "name" in value && typeof value.name === "string" && "thumbnail" in value && typeof value.thumbnail === "string" && value.thumbnail.startsWith("data:image/webp;") && "width" in value && typeof value.width === "number" && "height" in value && typeof value.height === "number" && "isVideo" in value && typeof value.isVideo === "boolean" && "created" in value && typeof value.created === "number" && !("source" in value);
  }
  function readLibrary(db) {
    return new Promise((resolve, reject) => {
      const request = db.transaction(catalog).objectStore(catalog).getAll();
      request.onsuccess = () => {
        resolve(request.result.filter(isLocalItem).sort((a, b) => (b.created ?? 0) - (a.created ?? 0)));
      };
      request.onerror = () => {
        reject(request.error ?? new Error("无法读取壁纸库"));
      };
    });
  }
  function readFile(db, id) {
    return new Promise((resolve, reject) => {
      const request = db.transaction(media).objectStore(media).get(id);
      request.onsuccess = () => {
        if (request.result instanceof Blob) resolve(request.result);
        else reject(new Error("找不到原图"));
      };
      request.onerror = () => {
        reject(request.error ?? new Error("读取失败"));
      };
    });
  }
  function linkedURL(id) {
    return id && /^[0-9a-f]{32}$/.test(id) ? new URL("whale-gallery/media/" + id, document.baseURI).href : "";
  }
  function updateLibrary(db, entry, file, project, isLink = false) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction([catalog, media], "readwrite");
      tx.oncomplete = () => {
        resolve();
      };
      tx.onabort = () => {
        reject(tx.error ?? new Error("存储失败"));
      };
      try {
        if (file || isLink) {
          if (file) tx.objectStore(media).put(file, entry.id);
          if (project) tx.objectStore(media).put(project, "project:" + entry.id);
          tx.objectStore(catalog).put(entry);
        } else {
          tx.objectStore(media).delete(entry.id);
          tx.objectStore(media).delete("project:" + entry.id);
          tx.objectStore(catalog).delete(entry.id);
        }
      } catch (error) {
        tx.abort();
        reject(error instanceof Error ? error : new Error("存储失败"));
      }
    });
  }
  function readProject(db, id) {
    return new Promise((resolve, reject) => {
      const request = db.transaction(media).objectStore(media).get("project:" + id);
      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(new Error("工程读取失败"));
      };
    });
  }

  // src/view.ts
  var paths = {
    picture: "M3 4h18v16H3zM3 17l5-5 4 4 4-5 5 6M11 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0",
    text: "M4 7V4h16v3M12 4v16m-4 0h8",
    circle: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
    diamond: "M12 2 22 12 12 22 2 12Z",
    square: "M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3Z",
    sun: "M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1",
    star: "m12 2 3 7 7 .5-5.5 5 1.8 7L12 18l-6.3 3.5 1.8-7-5.5-5L9 9z",
    triangle: "M12 3 2 20h20Z",
    layers: "m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",
    grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    eye: "M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
    hide: "M3 3l18 18M9 5q7-2 13 7l-3 4M5 8l-3 4q6 9 13 7",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3",
    unlock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0M12 14v3",
    up: "M12 20V4m-7 7 7-7 7 7",
    down: "M12 4v16m-7-7 7 7 7-7",
    copy: "M9 9h12v12H9zM5 15H3V3h12v2",
    undo: "M4 11h10a6 6 0 0 1 0 12M9 6l-5 5 5 5",
    redo: "M20 11H10a6 6 0 0 0 0 12M15 6l5 5-5 5",
    download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
    minus: "M5 12h14",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
    target: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0M12 2v5m0 10v5M2 12h5m10 0h5",
    brush: "M8 13 18 3q3-2 3 2l-9 11M3 21q2-1 2-4a4 4 0 1 1 7 2q-2 3-9 2z",
    zoom: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-7-3v6M7 10h6m2 5 6 6",
    style: "M3 7h5m4 0h9M3 17h10m4 0h4M12 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm5 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
    pen: "m3 21 5-1L21 7l-4-4L4 16zM14 6l4 4M6 3v6M3 6h6m9 10v5m-2.5-2.5h5",
    box: "M3 19V5h7l2 3h9v11H3Zm9-8v5m-2.5-2.5h5",
    plus: "M12 5v14M5 12h14",
    close: "M6 6l12 12M18 6 6 18",
    left: "m15 5-7 7 7 7",
    right: "m9 5 7 7-7 7",
    heart: "M12 20S2 14 2 8a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 6-10 12-10 12Z",
    remove: "M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6m4-6v6",
    check: "m5 12 4 4L19 6",
    pause: "M8 5v14M16 5v14",
    play: "M7 4v16l13-8Z",
    preview: "M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5",
    clock: "M12 7v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0",
    shuffle: "M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3M14 9c1-2 2-3 4-3h3m-3-3 3 3-3 3",
    chevron: "m6 9 6 6 6-6",
    info: "M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20ZM12 11v6M12 7.5v.01"
  };
  function icon(name) {
    return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="${paths[name]}"/></svg>`;
  }
  function button(id, iconName, label) {
    return `<button class="round" id="${id}" aria-label="${label}" title="${label}">${icon(iconName)}</button>`;
  }
  var logo = `<img class="logo brand" src="${resolveAsset("whale-logo.png")}" alt="鲸屿壁纸">`;
  var template = `<dialog aria-label="鲸屿壁纸">
 <video class="ocean" loop muted playsinline preload="none"></video><div class="bloom"></div>
 <section class="panel">
 <header class="topbar">
  <div class="identity">${logo}<div class="identity-text"><h1>鲸屿壁纸</h1></div></div>
  <label class="library-search">${icon("search")}<input type="search" id="searchWall" placeholder="搜索壁纸" aria-label="搜索壁纸"></label>
  <span class="spacer"></span>
  <button class="primary" id="create">${icon("pen")}制作壁纸</button>
  <input id="files" type="file" multiple accept=".png,.jpg,.jpeg,.gif,.webp,.avif,.mp4,.webm" hidden>
  <details class="menu" id="addMenu">
   <summary class="soft" title="导入或收录壁纸" aria-label="添加壁纸">${icon("plus")}<span>添加壁纸</span>${icon("chevron")}</summary>
   <div class="menu-panel">
    <button class="menu-item" id="import">${icon("plus")}<span><b>导入本地文件</b><small>选择图片、GIF、MP4 或 WebM，也可以直接拖入</small></span></button>
    <button class="menu-item" id="collect">${icon("box")}<span><b>收录文件夹或壁纸引擎</b><small>从本地目录或已启用的壁纸引擎批量挑选</small></span></button>
    <button class="menu-item" id="sync">${icon("shuffle")}<span><b>Wallpaper Engine 同步</b><small>读取本机 Steam 中已安装的壁纸项目</small></span></button>
   </div>
  </details>
  <details class="menu" id="toolsMenu">
   <summary class="soft" title="外观与创作工具" aria-label="外观与创作工具">${icon("style")}<span>工具</span>${icon("chevron")}</summary>
   <div class="menu-panel">
    <button class="menu-item" id="theme">${icon("style")}<span><b>界面样式</b><small>调整输入框、侧边栏、气泡等组件的材质与字体</small></span></button>
    <button class="menu-item" id="studio">${icon("pen")}<span><b>制作壁纸</b><small>用渐变、底图、文字和图层创作自己的壁纸</small></span></button>
   </div>
  </details>
  ${button("close", "close", "关闭")}
 </header>
 <div class="workspace">
  <main class="library">
   <div class="library-head"><div class="bar" aria-label="壁纸分类">
    <button data-tab="all">全部<small></small></button><button data-tab="saved">收藏<small></small></button><button data-tab="local">本地<small></small></button><button data-tab="collected">收录<small></small></button><button data-tab="works">作品<small></small></button>
   </div><span class="spacer"></span><div class="density">${button("normal", "picture", "大图浏览")}${button("dense", "grid", "紧凑浏览")}</div></div>
   <div class="scroll"><div class="grid"></div><div class="empty"></div></div>
  </main>
  <aside class="current-panel" aria-label="当前壁纸与显示设置">
   <div class="eyebrow">当前壁纸<span class="spacer"></span><span class="mode"></span></div>
   <div class="stage">
    <div class="cover"></div><div class="live-cover"></div><div class="stage-shade"></div>
    <div class="wg-stars"></div>
   </div>
   <div class="current-meta"><h2></h2><div class="description"></div></div>
   <div class="preset-bar" hidden>
    <span class="preset-summary"></span><span class="spacer"></span>
    <button class="preset-action" id="presetInstall" type="button"></button>
    <button class="preset-action" id="presetRemove" type="button">卸载</button>
   </div>
   <div class="actions">
    <button class="action" id="prev" title="上一张">${icon("left")}<span>上一张</span></button><button class="action" id="next" title="下一张"><span>下一张</span>${icon("right")}</button><button class="action" id="shuffle" title="随机切换">${icon("shuffle")}<span>随机</span></button>
    <button class="action wide" id="preview" title="预览聊天效果">${icon("preview")}<span>预览聊天效果</span></button><button class="action wide" id="frame" title="调整画面">${icon("zoom")}<span>调整画面</span></button>
   </div>
   <button class="style-entry" id="openTheme">${icon("style")}界面样式<span class="spacer"></span><small>材质、字体与光效</small>${icon("right")}</button>
   <div class="settings">
    <div class="setting-row">
     <label class="toggle"><input type="checkbox" id="enabled"><i></i><span>显示壁纸</span></label>
     <div class="scope"><button id="chatOnly">仅聊天区</button><button id="full">铺满窗口</button></div>
    </div>
    <label class="range">可见度<input id="visibility" type="range" min="10" max="100"><output></output></label>
    <label class="range">模糊<input id="blur" type="range" min="0" max="20"><output></output></label>
    <div class="setting-row">
     <label class="rotation" title="按顺序轮播全部壁纸">${icon("clock")}<span>轮播</span>
      <select aria-label="轮播间隔">${intervals.map((n) => `<option value="${String(n)}">${n ? String(n) + " 分钟" : "关闭"}</option>`).join("")}</select>
     </label>
     <button id="reset" title="恢复可见度和模糊的默认值">恢复默认</button>
    </div>
    <div class="cinema">
     ${button("movie", "pause", "暂停页面背景")}
     <label>弹窗背景<input id="panelOpacity" type="range" min="0" max="100" aria-label="弹窗背景可见度"><output></output></label>
    </div>
   </div>
  </aside>
 </div>
 <div class="drop">松开即可导入图片或视频</div>
 </section>
 <section class="lab"></section><div class="peek">${button("peekPrev", "left", "预览上一张")}<button id="return">返回壁纸库</button>${button("peekNext", "right", "预览下一张")}</div>
 <div role="status"></div>
 <dialog id="confirm"><h3>移除这张壁纸？</h3><p></p><div><button id="cancel">取消</button><button id="remove">移除</button></div></dialog>
</dialog>`;
  function makeCard(item, isSaved) {
    const card = document.createElement("article");
    card.dataset.id = item.id;
    card.innerHTML = `<button class="choose"><img loading="lazy" alt=""><span class="name"></span><small class="dimensions"></small><span class="tick">${icon("check")}</span>
 ${item.isVideo ? '<span class="video">' + icon("play") + "</span>" : ""}</button>
 <button class="favorite round">${icon("heart")}</button>
 ${item.presetId && item.isVideo ? '<button class="install" type="button" hidden></button>' : ""}
 ${item.source ? "" : '<button class="delete round">' + icon("remove") + "</button>"}`;
    find(card, "img", HTMLImageElement).src = item.thumbnail;
    find(card, ".name").textContent = item.name;
    find(card, ".dimensions").textContent = String(item.width) + " × " + String(item.height);
    const choice = find(card, ".choose");
    choice.title = item.name;
    choice.setAttribute("aria-label", "应用 " + item.name);
    const favorite = find(card, ".favorite");
    favorite.setAttribute("aria-pressed", String(isSaved));
    favorite.title = isSaved ? "取消收藏" : "收藏";
    favorite.setAttribute("aria-label", favorite.title + " " + item.name);
    if (!item.source) {
      const trash = find(card, ".delete");
      trash.title = "移除";
      trash.setAttribute("aria-label", "移除 " + item.name);
    }
    return card;
  }
  function find(root, selector, kind = HTMLElement) {
    const element = root.querySelector(selector);
    if (!(element instanceof kind)) throw new Error("Missing UI element " + selector);
    return element;
  }

  // src/controls.ts
  function heading(title, buttons) {
    return `<header>${logo}<button class="soft" id="back">${icon("left")}壁纸库</button><h1>${title}</h1><span class="spacer"></span>${buttons}</header>`;
  }
  function range(name, label, min, max, unit = "") {
    return `<label class="slider">${label}<input type="range" min="${String(min)}" max="${String(max)}" data-key="${name}" data-unit="${unit}"><output></output></label>`;
  }
  function field(name, label, kind = "color") {
    return `<label class="field">${label}<input data-key="${name}" type="${kind}" maxlength="80"></label>`;
  }
  var fontControls = `<label class="field">字体<input type="text" data-key="font" maxlength="60" list="fonts" placeholder="输入已安装的字体名"></label>
<datalist id="fonts">${["Microsoft YaHei UI", "SimSun", "KaiTi", "FangSong", "DengXian", "Source Han Sans SC", "Source Han Serif SC", "Segoe UI", "Georgia", "Consolas", "Arial"].map((font) => "<option>" + font + "</option>").join("")}</datalist>
<div class="pair">${field("ink", "文字")}${field("italic", "斜体", "checkbox")}</div>
${range("weight", "字重", 1, 9, "00")}${range("spacing", "字距", -3, 24, "px")}`;
  function fontName(value) {
    const name = value.replace(/[^\p{L}\p{M}0-9 _-]/gu, "").trim();
    return name ? '"' + name + '", sans-serif' : "sans-serif";
  }
  function bindFields(root, value, change) {
    for (const node of root.querySelectorAll(
      "[data-key]"
    )) {
      const key3 = node.dataset.key;
      if (!key3 || !Object.hasOwn(value, key3)) continue;
      const data = Reflect.get(value, key3);
      if (typeof data === "boolean" && node instanceof HTMLInputElement) node.checked = data;
      else if (typeof data === "string" || typeof data === "number") node.value = String(data);
      const output = () => {
        if (node.type === "range" && node.parentElement)
          find(node.parentElement, "output").textContent = node.value + (node.dataset.unit ?? "");
      };
      output();
      node.oninput = () => {
        const next = typeof data === "boolean" && node instanceof HTMLInputElement ? node.checked : typeof data === "number" ? Number(node.value) : node.value;
        Reflect.set(value, key3, next);
        output();
        change(key3);
      };
    }
  }
  function setStars(container, count, color, speed, kind) {
    const stamp = [count, color, speed, kind].join("|");
    if (container.dataset.stamp === stamp) return;
    container.dataset.stamp = stamp;
    container.dataset.motion = kind;
    container.style.color = color;
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const dot = document.createElement("i");
      const size = (kind === "光斑" ? 5 : 1.4) * (1 + i * 7 % 13 / 8);
      dot.style.cssText = `top:${String((i * 17.741 + 3) % 100)}%;left:${String((i * 43.344 + 5) % 100)}%;width:${String(size)}px;height:${String(size)}px;animation-delay:-${String(i * 1.7)}s;animation-duration:${String((8 + i % 9) * 50 / speed)}s`;
      fragment.append(dot);
    }
    container.replaceChildren(fragment);
  }

  // src/frame.ts
  var defaults = { zoom: 100, x: 50, y: 50, fit: "cover", base: "#10192e" };
  var key2 = "whale-frame:";
  function clamp(v, low = 0, high = 100) {
    return Math.max(low, Math.min(high, Math.round(v)));
  }
  function readFrame(id) {
    const f = { ...defaults };
    try {
      const raw = JSON.parse(localStorage.getItem(key2 + id) ?? "null");
      if (!raw || typeof raw !== "object") return f;
      if ("zoom" in raw && typeof raw.zoom === "number") f.zoom = clamp(raw.zoom, 10, 400);
      if ("x" in raw && typeof raw.x === "number") f.x = clamp(raw.x);
      if ("y" in raw && typeof raw.y === "number") f.y = clamp(raw.y);
      if ("fit" in raw && (raw.fit === "contain" || raw.fit === "fill")) f.fit = raw.fit;
      if ("base" in raw && typeof raw.base === "string" && /^#[\da-f]{6}$/i.test(raw.base)) f.base = raw.base;
    } catch {
    }
    return f;
  }
  function deleteFrame(id) {
    try {
      localStorage.removeItem(key2 + id);
    } catch {
    }
  }
  function position(node, f) {
    const pos = String(f.x) + "% " + String(f.y) + "%";
    node.style.objectFit = f.fit;
    node.style.objectPosition = pos;
    node.style.transformOrigin = pos;
    node.style.transform = "scale(" + String(f.zoom / 100) + ")";
  }
  var Preview = class {
    container;
    id = "";
    url = "";
    player;
    token = 0;
    clear() {
      this.token++;
      this.id = "";
      this.container = void 0;
      const p = this.player;
      if (p) {
        p.remove();
        if (p instanceof HTMLVideoElement) {
          p.pause();
          p.removeAttribute("src");
          p.load();
        }
        this.player = void 0;
      }
      if (this.url) URL.revokeObjectURL(this.url);
      this.url = "";
    }
    async show(container, item, db, framed = true) {
      if (this.id === item.id && this.container === container) return;
      this.clear();
      this.id = item.id;
      this.container = container;
      const token = this.token;
      try {
        const source = item.source ?? linkedURL(item.linked);
        const file = !source && db ? await readFile(db, item.id) : null;
        if (this.token !== token || !container.isConnected) return;
        this.url = file ? URL.createObjectURL(file) : "";
        const node = item.isVideo ? document.createElement("video") : new Image();
        this.player = node;
        node.className = "wg-live";
        if (node instanceof HTMLVideoElement) {
          node.muted = true;
          node.playsInline = true;
          node.loop = true;
          node.autoplay = true;
          node.poster = item.thumbnail;
        } else node.alt = "";
        if (framed) {
          const f = readFrame(item.id);
          position(node, f);
          container.style.backgroundColor = f.base;
        }
        node.src = source || this.url || item.thumbnail;
        container.append(node);
        if (node instanceof HTMLVideoElement) await node.play();
      } catch {
      }
    }
  };
  function framing(work, wall) {
    const { root, item, signal, db, notify } = work;
    const frame = readFrame(item.id);
    root.innerHTML = heading(
      "调整画面",
      '<button class="soft" id="frameDefault">恢复默认</button><button class="primary" id="saveFrame">保存构图</button>'
    ) + `
 <div class="columns"><div class="desk"><div class="frame-board"><div class="frame-view"></div></div>
 <div class="tools"><small>滚轮缩放，拖动调整位置。此构图只对当前壁纸生效。</small></div></div>
 <div class="inspector"><h3>画面适配</h3><label class="field">模式<select data-key="fit"><option value="cover">等比铺满</option><option value="contain">完整显示</option><option value="fill">拉伸</option></select></label>
 ${range("zoom", "缩放", 10, 400, "%")}${range("x", "横向位置", 0, 100, "%")}${range("y", "纵向位置", 0, 100, "%")}
 <div class="tools"><button class="soft" id="center">居中</button><button class="soft" id="actual">100%</button></div>
 ${field("base", "留白底色")}<small>缩小画面或选择完整显示时，空余区域会使用此颜色。背景可见度和模糊在壁纸库底部调整。</small>
 </div></div>`;
    const view = find(root, ".frame-view");
    const board = find(root, ".frame-board");
    const player = new Preview();
    const render = () => {
      for (const node of [view, wall]) {
        node.style.backgroundColor = frame.base;
        const media2 = Array.from(node.querySelectorAll("img,video")).at(-1);
        if (media2) position(media2, frame);
      }
    };
    const refresh = () => {
      bindFields(root, frame, render);
      render();
    };
    const size = () => {
      const aspect = wall.clientWidth && wall.clientHeight ? wall.clientWidth / wall.clientHeight : innerWidth / innerHeight;
      const width = Math.min(board.clientWidth, board.clientHeight * aspect);
      view.style.width = String(width) + "px";
      view.style.height = String(width / aspect) + "px";
    };
    const watcher = new ResizeObserver(size);
    watcher.observe(board);
    signal.addEventListener(
      "abort",
      () => {
        watcher.disconnect();
        player.clear();
        const prefs = readFrame(item.id);
        wall.style.backgroundColor = prefs.base;
        const node = Array.from(wall.querySelectorAll("img,video")).at(-1);
        if (node) position(node, prefs);
      },
      { once: true }
    );
    void player.show(view, item, db).then(() => {
      if (!signal.aborted) render();
    });
    view.onwheel = (e) => {
      e.preventDefault();
      frame.zoom = clamp(frame.zoom + (e.deltaY < 0 ? 5 : -5), 10, 400);
      refresh();
    };
    view.onpointerdown = (e) => {
      e.preventDefault();
      view.setPointerCapture(e.pointerId);
      const { x, y } = frame;
      const w = view.clientWidth, h = view.clientHeight;
      const ratio = (frame.fit === "contain" ? Math.min : Math.max)(w / item.width, h / item.height);
      const dx = w - (frame.fit === "fill" ? w : item.width * ratio) * frame.zoom / 100;
      const dy = h - (frame.fit === "fill" ? h : item.height * ratio) * frame.zoom / 100;
      view.onpointermove = (ev) => {
        if (Math.abs(dx) > 1) frame.x = clamp(x + (ev.clientX - e.clientX) * 100 / dx);
        if (Math.abs(dy) > 1) frame.y = clamp(y + (ev.clientY - e.clientY) * 100 / dy);
        refresh();
      };
      view.onlostpointercapture = () => {
        view.onpointermove = null;
      };
    };
    find(root, "#center").onclick = () => {
      frame.x = 50;
      frame.y = 50;
      refresh();
    };
    find(root, "#actual").onclick = () => {
      frame.zoom = 100;
      refresh();
    };
    find(root, "#frameDefault").onclick = () => {
      Object.assign(frame, defaults);
      refresh();
    };
    find(root, "#saveFrame").onclick = () => {
      try {
        localStorage.setItem(key2 + item.id, JSON.stringify(frame));
        work.back();
        notify("已保存「" + item.name + "」的构图");
      } catch {
        notify("保存构图失败", "error");
      }
    };
    size();
    refresh();
  }

  // src/media.ts
  var supported = /\.(jpe?g|webp|gif|avif|png|mp4|webm)$/i;
  var maxBytes = 200 * 1024 * 1024;
  var reduced = matchMedia("(prefers-reduced-motion: reduce)");
  var captionToken = "--dsw-specific-sidebar-fill";
  var captionTints = { dark: "rgba(9, 16, 28, 0.62)", light: "rgba(248, 249, 252, 0.66)" };
  function free(node) {
    node.remove();
    if (node.src.startsWith("blob:")) URL.revokeObjectURL(node.src);
    node.removeAttribute("src");
    if (node instanceof HTMLVideoElement) {
      node.pause();
      node.load();
    }
  }
  function prepare(url, isVideo, signal) {
    const node = isVideo ? document.createElement("video") : new Image();
    return new Promise((resolve, reject) => {
      let hasSettled = false;
      const timeout = window.setTimeout(() => {
        finish(false);
      }, 18e3);
      const onCancel = () => {
        finish(false);
      };
      const finish = (isReady) => {
        if (hasSettled) return;
        hasSettled = true;
        clearTimeout(timeout);
        signal.removeEventListener("abort", onCancel);
        node.onerror = null;
        if (node instanceof HTMLVideoElement) node.onloadeddata = null;
        if (isReady) {
          resolve(node);
          return;
        }
        free(node);
        reject(new Error("无法解码，请检查格式和文件完整性"));
      };
      if (signal.aborted) {
        onCancel();
        return;
      }
      signal.addEventListener("abort", onCancel, { once: true });
      node.onerror = onCancel;
      if (node instanceof HTMLVideoElement) {
        node.muted = true;
        node.loop = true;
        node.playsInline = true;
        node.preload = "auto";
        node.onloadeddata = () => {
          finish(node.videoWidth > 0);
        };
      }
      node.src = url;
      if (node instanceof HTMLImageElement) {
        node.decode().then(() => {
          finish(node.naturalWidth > 0);
        }, onCancel);
      }
    });
  }
  async function inspect(file, signal) {
    if (!supported.test(file.name) || !file.size || file.type === "image/svg+xml")
      throw new Error("不支持该文件");
    if (file.size > maxBytes) throw new Error("单个文件不能超过 200 MB");
    return await inspectUrl(
      URL.createObjectURL(file),
      /\.(mp4|webm)$/i.test(file.name),
      file.name.replace(supported, "") || file.name,
      signal
    );
  }
  async function inspectUrl(url, isVideo, title, signal) {
    const node = await prepare(url, isVideo, signal);
    try {
      const [width, height] = node instanceof HTMLVideoElement ? [node.videoWidth, node.videoHeight] : [node.naturalWidth, node.naturalHeight];
      const canvas = document.createElement("canvas");
      canvas.width = 480;
      canvas.height = 270;
      const scale = Math.max(480 / width, 270 / height);
      const context = canvas.getContext("2d");
      if (!context) throw new Error("预览生成失败");
      context.drawImage(
        node,
        (480 - width * scale) / 2,
        (270 - height * scale) / 2,
        width * scale,
        height * scale
      );
      const id = Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      return {
        id,
        name: title,
        created: Date.now(),
        isVideo,
        width,
        height,
        thumbnail: canvas.toDataURL("image/webp", 0.84)
      };
    } finally {
      free(node);
    }
  }
  var Backdrop = class {
    element = document.createElement("div");
    phase = null;
    isFull = true;
    abort = new AbortController();
    current;
    previous;
    transition;
    caption;
    captionBefore = "";
    captionPriority = "";
    watcher = new MutationObserver(() => {
      this.attach();
    });
    themeWatcher = new MutationObserver(() => {
      this.refreshCaptionTint();
    });
    constructor(signal) {
      this.element.className = "whale-gallery-wall";
      this.element.setAttribute("aria-hidden", "true");
      this.watcher.observe(document.body, { childList: true, subtree: true });
      this.themeWatcher.observe(document.body, { attributes: true, attributeFilter: ["data-ds-dark-theme"] });
      document.addEventListener(
        "visibilitychange",
        () => {
          this.syncPlayback();
        },
        { signal }
      );
      signal.addEventListener(
        "abort",
        () => {
          this.watcher.disconnect();
          this.themeWatcher.disconnect();
          this.clear();
        },
        { once: true }
      );
      this.attach();
    }
    attach(force = false) {
      if (!force && this.element.isConnected && this.phase?.isConnected) return;
      this.phase = document.querySelector('[data-phase="hero"],[data-phase="active"],[data-phase="settling"]');
      const frame = this.isFull ? document.querySelector("[data-shell-overlay]")?.parentElement : null;
      const anchor = this.phase && (frame?.contains(this.phase) ? frame : this.phase);
      this.element.toggleAttribute("data-full", !!frame && anchor === frame);
      if (anchor && anchor !== this.element.parentElement) anchor.prepend(this.element);
      if (!anchor) this.element.remove();
      this.syncPlayback();
    }
    syncPlayback() {
      const video2 = this.current;
      if (!(video2 instanceof HTMLVideoElement)) return;
      if (document.hidden || !this.element.isConnected) video2.pause();
      else if (video2.paused)
        void video2.play().catch(() => {
        });
    }
    /**
     * The Windows caption overlay reads `--dsw-specific-sidebar-fill` for both its tint and the
     * native title-row strip. While the full-window wallpaper makes that row translucent, tint the
     * token instead of leaving the caption a solid separate block.
     */
    refreshCaptionTint() {
      const active = this.element.hasAttribute("data-full") && this.element.dataset.current !== void 0;
      if (!active) {
        if (this.caption === void 0) return;
        if (this.captionBefore)
          document.body.style.setProperty(captionToken, this.captionBefore, this.captionPriority);
        else document.body.style.removeProperty(captionToken);
        this.caption = void 0;
        return;
      }
      const tint2 = document.body.hasAttribute("data-ds-dark-theme") ? captionTints.dark : captionTints.light;
      if (this.caption === tint2) return;
      if (this.caption === void 0) {
        this.captionBefore = document.body.style.getPropertyValue(captionToken);
        this.captionPriority = document.body.style.getPropertyPriority(captionToken);
      }
      document.body.style.setProperty(captionToken, tint2, "important");
      this.caption = tint2;
    }
    adjust(settings) {
      if (settings.isFull !== this.isFull) {
        this.isFull = settings.isFull;
        this.attach(true);
      }
      this.element.style.setProperty("--wg-visible", String(settings.visibility / 100));
      this.element.style.setProperty("--wg-blur", String(settings.blur) + "px");
      this.refreshCaptionTint();
    }
    clear() {
      this.abort.abort();
      this.transition?.cancel();
      this.transition = void 0;
      if (this.previous) free(this.previous);
      if (this.current) free(this.current);
      this.current = void 0;
      this.previous = void 0;
      this.element.removeAttribute("data-current");
      this.element.style.backgroundColor = "";
      this.refreshCaptionTint();
    }
    async switchTo(entry, db) {
      this.abort.abort();
      this.abort = new AbortController();
      const signal = this.abort.signal;
      if (this.element.dataset.current === entry.id) return true;
      const src = entry.source ?? linkedURL(entry.linked);
      const blob = !src && db ? await readFile(db, entry.id) : void 0;
      signal.throwIfAborted();
      const url = blob ? URL.createObjectURL(blob) : src;
      if (!url) throw new Error("无法读取壁纸");
      const next = await prepare(url, entry.isVideo, signal);
      if (this.transition && !signal.aborted) await this.transition.finished.catch(() => void 0);
      if (signal.aborted) {
        free(next);
        return false;
      }
      const f = readFrame(entry.id);
      this.element.style.backgroundColor = f.base;
      position(next, f);
      this.element.append(next);
      this.previous = this.current;
      this.current = next;
      this.element.dataset.current = entry.id;
      this.syncPlayback();
      this.refreshCaptionTint();
      const animation = next.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: reduced.matches ? 0 : 380,
        easing: "ease-in-out"
      });
      this.transition = animation;
      void animation.finished.then(
        () => {
          if (this.transition !== animation) return;
          if (this.previous) free(this.previous);
          this.previous = void 0;
          this.transition = void 0;
        },
        () => void 0
      );
      return true;
    }
  };

  // src/gallery.css
  var gallery_default = ":host {\r\n  all: initial;\r\n  --wg-ink: #eef6ff;\r\n  --wg-muted: #9fb3cd;\r\n  --wg-faint: #7d93af;\r\n  --wg-line: rgba(170, 205, 255, 0.13);\r\n  --wg-line-strong: rgba(180, 220, 255, 0.26);\r\n  --wg-surface: rgba(255, 255, 255, 0.045);\r\n  --wg-surface-hover: rgba(255, 255, 255, 0.085);\r\n  --wg-well: rgba(3, 9, 19, 0.45);\r\n  --wg-accent: #9bd9ff;\r\n  --wg-accent-soft: rgba(155, 217, 255, 0.15);\r\n  --wg-accent-ink: #062137;\r\n  --wg-danger: #ffb3bf;\r\n  --wg-radius: 14px;\r\n}\r\n* {\r\n  box-sizing: border-box;\r\n}\r\ndialog {\r\n  margin: auto;\r\n  padding: 0;\r\n  border: none;\r\n  background: transparent;\r\n  color: var(--wg-ink);\r\n  font:\r\n    14px/1.45 'Segoe UI',\r\n    'Microsoft YaHei UI',\r\n    'PingFang SC',\r\n    sans-serif;\r\n  letter-spacing: 0.01em;\r\n  color-scheme: dark;\r\n  max-width: 100vw;\r\n  max-height: 100dvh;\r\n  overflow: visible;\r\n  -webkit-app-region: no-drag;\r\n}\r\ndialog::backdrop {\r\n  background: rgba(3, 8, 18, 0.55);\r\n  backdrop-filter: blur(12px);\r\n}\r\ndialog:not(#confirm) {\r\n  isolation: isolate;\r\n  overflow: hidden;\r\n  border-radius: 28px;\r\n  background: #07111f;\r\n  box-shadow: 0 32px 110px rgba(2, 8, 20, 0.78);\r\n}\r\nbutton,\r\nselect,\r\ninput {\r\n  border: none;\r\n  font: inherit;\r\n  color: inherit;\r\n  cursor: pointer;\r\n}\r\nbutton,\r\nselect {\r\n  background: transparent;\r\n  padding: 0;\r\n  display: inline-flex;\r\n  align-items: center;\r\n  justify-content: center;\r\n  gap: 6px;\r\n  transition:\r\n    background 0.18s ease,\r\n    color 0.18s ease,\r\n    border-color 0.18s ease,\r\n    box-shadow 0.18s ease,\r\n    translate 0.18s ease;\r\n}\r\nbutton:focus-visible,\r\nselect:focus-visible,\r\ninput:focus-visible,\r\nsummary:focus-visible,\r\n.toggle:focus-within i {\r\n  outline: 2px solid var(--wg-accent);\r\n  outline-offset: 2px;\r\n}\r\nbutton:disabled {\r\n  opacity: 0.45;\r\n  cursor: default;\r\n}\r\nsvg {\r\n  width: 18px;\r\n  height: 18px;\r\n  flex: none;\r\n}\r\n.spacer {\r\n  flex: 1;\r\n}\r\nh1,\r\nh2,\r\nh3,\r\np {\r\n  margin: 0;\r\n}\r\nsmall {\r\n  font-size: 11px;\r\n  color: var(--wg-muted);\r\n  font-variant-numeric: tabular-nums;\r\n}\r\n.round {\r\n  width: 34px;\r\n  height: 34px;\r\n  border-radius: 50%;\r\n  color: #cbd9ec;\r\n  flex: none;\r\n}\r\n.round:hover {\r\n  background: var(--wg-surface-hover);\r\n  color: #fff;\r\n}\r\n.logo.brand {\r\n  display: block;\r\n  flex: none;\r\n  width: 76px;\r\n  height: 45px;\r\n  object-fit: cover;\r\n  object-position: 50% 49%;\r\n  background: white;\r\n  border: 1px solid rgba(255, 255, 255, 0.85);\r\n  border-radius: 12px;\r\n  box-shadow: 0 2px 16px rgba(169, 234, 255, 0.16);\r\n  image-rendering: auto;\r\n}\r\n.soft,\r\n.primary {\r\n  height: 36px;\r\n  padding: 0 12px;\r\n  border-radius: 11px;\r\n  font-size: 13px;\r\n  font-weight: 500;\r\n  white-space: nowrap;\r\n  color: #e5f1ff;\r\n  background: var(--wg-surface);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n}\r\n.soft:hover {\r\n  background: var(--wg-surface-hover);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line-strong);\r\n  color: #fff;\r\n}\r\n.soft svg,\r\n.primary svg {\r\n  width: 16px;\r\n  height: 16px;\r\n}\r\n.primary {\r\n  background: linear-gradient(115deg, #c8efff, #94d2ff);\r\n  color: var(--wg-accent-ink);\r\n  font-weight: 650;\r\n  box-shadow:\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.7),\r\n    0 4px 18px rgba(96, 196, 255, 0.22);\r\n}\r\n.primary:hover {\r\n  background: linear-gradient(115deg, #dcf6ff, #b0e0ff);\r\n  color: var(--wg-accent-ink);\r\n}\r\n\r\n/* ---------- top bar ---------- */\r\n.panel {\r\n  position: relative;\r\n  width: min(1440px, 96vw);\r\n  height: min(960px, 94dvh);\r\n  display: flex;\r\n  flex-direction: column;\r\n  overflow: hidden;\r\n  border-radius: 28px;\r\n  border: 1px solid var(--wg-line-strong);\r\n  background:\r\n    radial-gradient(95% 60% at 0% 0%, rgba(56, 120, 189, 0.18), transparent 58%),\r\n    radial-gradient(70% 55% at 100% 0%, rgba(112, 84, 167, 0.12), transparent 62%),\r\n    linear-gradient(180deg, rgba(8, 18, 34, 0.955), rgba(6, 12, 24, 0.975));\r\n  backdrop-filter: blur(34px) saturate(1.12);\r\n  box-shadow:\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.14),\r\n    0 32px 108px rgba(2, 8, 21, 0.72);\r\n}\r\n.panel > header.topbar {\r\n  flex: none;\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 10px;\r\n  height: 72px;\r\n  padding: 0 22px;\r\n  border-bottom: 1px solid var(--wg-line);\r\n  position: relative;\r\n  z-index: 6;\r\n}\r\n.identity {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 12px;\r\n  min-width: 0;\r\n}\r\n.identity-text {\r\n  min-width: 0;\r\n}\r\n.identity-text h1 {\r\n  font-size: 16px;\r\n  font-weight: 650;\r\n  letter-spacing: 0.05em;\r\n  color: #f4f9ff;\r\n  white-space: nowrap;\r\n}\r\n.library-search {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 9px;\r\n  flex: 0 1 300px;\r\n  min-width: 115px;\r\n  padding: 0 12px;\r\n  height: 36px;\r\n  margin-left: 22px;\r\n  border: 1px solid var(--wg-line);\r\n  background: var(--wg-well);\r\n  border-radius: 11px;\r\n  color: var(--wg-muted);\r\n}\r\n.library-search:focus-within {\r\n  border-color: var(--wg-accent);\r\n}\r\n.library-search input {\r\n  cursor: text;\r\n  outline: none;\r\n  background: none;\r\n  width: 100%;\r\n  min-width: 0;\r\n  font-size: 13px;\r\n  color: var(--wg-ink);\r\n}\r\n.library-search input::placeholder {\r\n  color: var(--wg-muted);\r\n}\r\n.library-search svg,\r\n.density svg,\r\n.style-entry svg {\r\n  width: 16px;\r\n  height: 16px;\r\n}\r\n.library-head,\r\n.density,\r\n.eyebrow,\r\n.style-entry {\r\n  display: flex;\r\n  align-items: center;\r\n}\r\n.library-head {\r\n  gap: 8px;\r\n  margin-bottom: 15px;\r\n  flex: none;\r\n  border-bottom: 1px solid var(--wg-line);\r\n  padding-bottom: 9px;\r\n}\r\n.density {\r\n  gap: 3px;\r\n  flex: none;\r\n}\r\n.density button {\r\n  width: 30px;\r\n  height: 30px;\r\n  border-radius: 8px;\r\n  color: var(--wg-muted);\r\n}\r\n.density [aria-pressed='true'] {\r\n  color: var(--wg-accent);\r\n  background: var(--wg-accent-soft);\r\n}\r\n.grid.dense {\r\n  grid-template-columns: repeat(auto-fill, minmax(min(144px, 100%), 1fr));\r\n  gap: 10px;\r\n}\r\n.grid.dense .dimensions {\r\n  display: none;\r\n}\r\n.grid.dense .name {\r\n  bottom: 8px;\r\n  font-size: 12px;\r\n}\r\n.dimensions {\r\n  position: absolute;\r\n  left: 12px;\r\n  bottom: 9px;\r\n  z-index: 1;\r\n  color: #c7d4e3;\r\n  font-size: 10.5px;\r\n}\r\n.choose[aria-pressed='true'] .name {\r\n  right: 36px;\r\n}\r\n.style-entry {\r\n  flex: none;\r\n  gap: 8px;\r\n  background: rgba(95, 182, 240, 0.08);\r\n  color: var(--wg-accent);\r\n  font-size: 12.5px;\r\n  padding: 11px;\r\n  border-radius: 10px;\r\n}\r\n.style-entry:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n.current-panel > * {\r\n  flex-shrink: 0;\r\n}\r\n.menu {\r\n  position: relative;\r\n  flex: none;\r\n}\r\n.menu > summary {\r\n  list-style: none;\r\n  user-select: none;\r\n  cursor: pointer;\r\n  height: 36px;\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  border-radius: 11px;\r\n  font-size: 13px;\r\n  font-weight: 500;\r\n  white-space: nowrap;\r\n}\r\n.menu > summary::-webkit-details-marker {\r\n  display: none;\r\n}\r\n.menu > summary > svg:last-child {\r\n  width: 13px;\r\n  height: 13px;\r\n  opacity: 0.7;\r\n  transition: rotate 0.18s ease;\r\n}\r\n.menu[open] > summary > svg:last-child {\r\n  rotate: 180deg;\r\n}\r\n.menu > summary.primary {\r\n  padding: 0 11px 0 12px;\r\n  color: var(--wg-accent-ink);\r\n}\r\n.menu > summary.soft {\r\n  padding: 0 10px 0 11px;\r\n}\r\n.menu[open] > summary {\r\n  box-shadow:\r\n    inset 0 0 0 1px var(--wg-line-strong),\r\n    0 0 0 3px rgba(155, 217, 255, 0.08);\r\n}\r\n.menu[open] > summary.primary {\r\n  color: var(--wg-accent-ink);\r\n}\r\n.menu[open] > summary.primary {\r\n  box-shadow:\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.7),\r\n    0 0 0 3px rgba(155, 217, 255, 0.16);\r\n}\r\n.menu-panel {\r\n  position: absolute;\r\n  top: calc(100% + 9px);\r\n  right: 0;\r\n  z-index: 30;\r\n  width: 330px;\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 2px;\r\n  padding: 6px;\r\n  border-radius: 15px;\r\n  background: #101e33;\r\n  border: 1px solid var(--wg-line-strong);\r\n  box-shadow:\r\n    0 22px 60px rgba(1, 7, 18, 0.66),\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.06);\r\n  animation: menu-in 0.14s ease-out both;\r\n}\r\n.menu-item {\r\n  display: flex;\r\n  align-items: flex-start;\r\n  justify-content: flex-start;\r\n  gap: 10px;\r\n  width: 100%;\r\n  padding: 10px;\r\n  border-radius: 10px;\r\n  text-align: left;\r\n  color: var(--wg-ink);\r\n  white-space: normal;\r\n}\r\n.menu-item:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n.menu-item > svg {\r\n  width: 17px;\r\n  height: 17px;\r\n  margin-top: 1px;\r\n  color: var(--wg-accent);\r\n}\r\n.menu-item > span {\r\n  min-width: 0;\r\n}\r\n.menu-item b {\r\n  display: block;\r\n  font-size: 13px;\r\n  font-weight: 600;\r\n  color: #f0f8ff;\r\n}\r\n.menu-item small {\r\n  display: block;\r\n  margin-top: 2px;\r\n  font-size: 11.5px;\r\n  line-height: 1.5;\r\n  color: var(--wg-muted);\r\n  white-space: normal;\r\n}\r\n@keyframes menu-in {\r\n  from {\r\n    opacity: 0;\r\n    translate: 0 -4px;\r\n  }\r\n}\r\n\r\n/* ---------- workspace ---------- */\r\n.workspace {\r\n  flex: 1;\r\n  min-height: 0;\r\n  min-width: 0;\r\n  display: grid;\r\n  grid-template-columns: minmax(0, 1fr) clamp(292px, 25vw, 336px);\r\n  gap: 18px;\r\n  padding: 16px 18px 18px 22px;\r\n}\r\n.library {\r\n  min-width: 0;\r\n  min-height: 0;\r\n  display: flex;\r\n  flex-direction: column;\r\n}\r\n.bar {\r\n  flex: 0 1 auto;\r\n  min-width: 0;\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 3px;\r\n  align-self: flex-start;\r\n  max-width: 100%;\r\n  padding: 0;\r\n  overflow-x: auto;\r\n  scrollbar-width: none;\r\n}\r\n.bar::-webkit-scrollbar {\r\n  display: none;\r\n}\r\n.bar button {\r\n  flex: none;\r\n  height: 34px;\r\n  padding: 0 12px;\r\n  gap: 6px;\r\n  border-radius: 8px;\r\n  font-size: 12.5px;\r\n  font-weight: 500;\r\n  color: var(--wg-muted);\r\n  white-space: nowrap;\r\n}\r\n.bar button small {\r\n  font-size: 10.5px;\r\n  color: var(--wg-faint);\r\n  padding: 0 5px;\r\n  min-width: 18px;\r\n  height: 17px;\r\n  display: inline-grid;\r\n  place-items: center;\r\n  border-radius: 10px;\r\n  background: rgba(255, 255, 255, 0.055);\r\n}\r\n.bar button:hover {\r\n  color: var(--wg-ink);\r\n  background: rgba(255, 255, 255, 0.045);\r\n}\r\n.bar [aria-pressed='true'] {\r\n  color: #f2fbff;\r\n  background: var(--wg-accent-soft);\r\n  box-shadow: inset 0 0 0 1px rgba(155, 217, 255, 0.3);\r\n}\r\n.bar [aria-pressed='true'] small {\r\n  color: #d6efff;\r\n  background: rgba(155, 217, 255, 0.2);\r\n}\r\n.scroll {\r\n  flex: 1;\r\n  min-height: 80px;\r\n  overflow: auto;\r\n  overscroll-behavior: contain;\r\n  scrollbar-width: thin;\r\n  scrollbar-color: rgba(122, 147, 191, 0.45) transparent;\r\n  padding: 2px 5px 8px 2px;\r\n  margin: 0 -5px 0 -2px;\r\n}\r\n.grid {\r\n  display: grid;\r\n  grid-template-columns: repeat(auto-fill, minmax(min(215px, 100%), 1fr));\r\n  gap: 12px;\r\n  align-content: start;\r\n}\r\narticle {\r\n  position: relative;\r\n  aspect-ratio: 16 / 9;\r\n}\r\n.choose,\r\n.choose img,\r\n.choose:after {\r\n  display: block;\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  border-radius: 12px;\r\n  object-fit: cover;\r\n}\r\n.choose {\r\n  overflow: hidden;\r\n  background: #16253e;\r\n  text-align: left;\r\n  box-shadow: 0 3px 14px rgba(4, 15, 32, 0.32);\r\n  transition:\r\n    box-shadow 0.22s ease,\r\n    translate 0.22s ease;\r\n}\r\n.choose img {\r\n  transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1);\r\n}\r\n.choose:hover img {\r\n  transform: scale(1.045);\r\n}\r\n.choose:after {\r\n  content: '';\r\n  background: linear-gradient(0deg, rgba(2, 9, 22, 0.86), rgba(2, 9, 22, 0.34) 38%, transparent 68%);\r\n}\r\narticle:hover .choose,\r\n.choose:focus-visible {\r\n  translate: 0 -2px;\r\n  box-shadow:\r\n    0 0 0 1px rgba(190, 233, 255, 0.55),\r\n    0 10px 26px rgba(4, 15, 32, 0.48);\r\n}\r\n.choose[aria-pressed='true'] {\r\n  box-shadow:\r\n    0 0 0 2px var(--wg-accent),\r\n    0 0 0 4px rgba(155, 217, 255, 0.16),\r\n    0 8px 24px rgba(4, 15, 32, 0.42);\r\n}\r\n.choose[aria-pressed='true']:hover {\r\n  box-shadow:\r\n    0 0 0 2px var(--wg-accent),\r\n    0 0 0 4px rgba(155, 217, 255, 0.16),\r\n    0 10px 24px rgba(4, 15, 32, 0.46);\r\n}\r\n.name {\r\n  white-space: nowrap;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n  position: absolute;\r\n  left: 11px;\r\n  right: 11px;\r\n  bottom: 25px;\r\n  z-index: 1;\r\n  font-size: 13px;\r\n  font-weight: 550;\r\n  color: #fff;\r\n  text-shadow: 0 1px 6px rgba(2, 8, 20, 0.65);\r\n}\r\n.tick,\r\n.video {\r\n  position: absolute;\r\n  display: grid;\r\n  place-items: center;\r\n  z-index: 1;\r\n}\r\n.tick {\r\n  bottom: 7px;\r\n  right: 7px;\r\n  background: var(--wg-accent);\r\n  border-radius: 50%;\r\n  color: var(--wg-accent-ink);\r\n  width: 20px;\r\n  height: 20px;\r\n  box-shadow: 0 2px 8px rgba(2, 8, 20, 0.45);\r\n}\r\n.tick svg {\r\n  width: 14px;\r\n  height: 14px;\r\n  stroke-width: 3;\r\n}\r\n.choose[aria-pressed='false'] .tick {\r\n  display: none;\r\n}\r\n.video {\r\n  left: 8px;\r\n  top: 8px;\r\n  width: 24px;\r\n  height: 24px;\r\n  border-radius: 50%;\r\n  background: rgba(4, 11, 27, 0.55);\r\n  backdrop-filter: blur(8px);\r\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.16);\r\n}\r\n.video svg {\r\n  fill: white;\r\n  width: 12px;\r\n  height: 12px;\r\n  margin-left: 1px;\r\n}\r\narticle .round {\r\n  position: absolute;\r\n  right: 7px;\r\n  top: 7px;\r\n  width: 27px;\r\n  height: 27px;\r\n  color: #fff;\r\n  background: rgba(8, 19, 37, 0.52);\r\n  backdrop-filter: blur(9px);\r\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.12);\r\n  opacity: 0.86;\r\n}\r\narticle .round:hover {\r\n  background: rgba(10, 24, 48, 0.9);\r\n  opacity: 1;\r\n}\r\narticle .round svg {\r\n  width: 15px;\r\n  height: 15px;\r\n}\r\n.favorite[aria-pressed='true'] {\r\n  opacity: 1;\r\n}\r\n.favorite[aria-pressed='true'] svg {\r\n  fill: #ff8d9f;\r\n  stroke: #ff8d9f;\r\n}\r\narticle .delete {\r\n  right: 39px;\r\n  opacity: 0;\r\n  transition:\r\n    opacity 0.18s ease,\r\n    background 0.18s ease;\r\n}\r\narticle:hover .delete,\r\narticle .delete:focus-visible {\r\n  opacity: 0.95;\r\n}\r\n.install {\r\n  position: absolute;\r\n  z-index: 2;\r\n  top: 7px;\r\n  right: 39px;\r\n  height: 27px;\r\n  padding: 0 9px;\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 4px;\r\n  border-radius: 999px;\r\n  color: #eef8ff;\r\n  font-size: 11px;\r\n  font-weight: 550;\r\n  white-space: nowrap;\r\n  background-color: rgba(8, 19, 37, 0.68);\r\n  backdrop-filter: blur(9px);\r\n  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.14);\r\n  transition:\r\n    background-color 0.18s ease,\r\n    color 0.18s ease;\r\n}\r\n.install[hidden] {\r\n  display: none;\r\n}\r\n.install .install-compact {\r\n  display: none;\r\n}\r\n.grid.dense .install .install-full {\r\n  display: none;\r\n}\r\n.grid.dense .install .install-compact {\r\n  display: inline;\r\n}\r\n.install svg {\r\n  width: 13px;\r\n  height: 13px;\r\n}\r\n.install:hover:not(:disabled) {\r\n  background-color: rgba(10, 24, 48, 0.94);\r\n}\r\n.install:disabled {\r\n  cursor: default;\r\n}\r\n.install[data-state='busy'] {\r\n  background-image: linear-gradient(\r\n    90deg,\r\n    rgba(95, 182, 240, 0.55) var(--preset-progress, 0%),\r\n    transparent var(--preset-progress, 0%)\r\n  );\r\n}\r\n.install[data-state='installed'] {\r\n  color: #bdf7e6;\r\n}\r\n.install[data-state='error'] {\r\n  color: #ffd9d9;\r\n}\r\n.empty:not(:empty) {\r\n  margin-top: 4px;\r\n  padding: 54px 16px;\r\n  text-align: center;\r\n  color: var(--wg-muted);\r\n  font-size: 13px;\r\n  line-height: 1.7;\r\n  border: 1px dashed var(--wg-line-strong);\r\n  border-radius: 14px;\r\n  background: rgba(255, 255, 255, 0.018);\r\n}\r\n\r\n/* ---------- current wallpaper panel ---------- */\r\n.current-panel {\r\n  min-width: 0;\r\n  min-height: 0;\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 11px;\r\n  padding: 14px;\r\n  overflow: auto;\r\n  scrollbar-width: thin;\r\n  scrollbar-color: rgba(122, 147, 191, 0.4) transparent;\r\n  border-radius: 20px;\r\n  background: rgba(255, 255, 255, 0.04);\r\n  border: 1px solid var(--wg-line);\r\n  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.045);\r\n}\r\n.eyebrow {\r\n  font-size: 10.5px;\r\n  font-weight: 600;\r\n  letter-spacing: 0.14em;\r\n  color: var(--wg-faint);\r\n  text-transform: uppercase;\r\n  line-height: 1;\r\n}\r\n.stage {\r\n  position: relative;\r\n  flex: none;\r\n  width: 100%;\r\n  aspect-ratio: 16 / 9;\r\n  overflow: hidden;\r\n  border-radius: 13px;\r\n  background: #101c30;\r\n  border: 1px solid var(--wg-line-strong);\r\n  box-shadow: 0 6px 18px rgba(3, 12, 27, 0.35);\r\n  isolation: isolate;\r\n}\r\n.cover,\r\n.cover img,\r\n.live-cover {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n}\r\n.cover img {\r\n  object-position: 50% 35%;\r\n  animation: appear 0.4s both;\r\n}\r\n.stage-shade {\r\n  position: absolute;\r\n  inset: 0;\r\n  z-index: 2;\r\n  pointer-events: none;\r\n  background:\r\n    linear-gradient(90deg, rgba(3, 11, 25, 0.5), transparent 62%),\r\n    linear-gradient(0deg, rgba(3, 11, 25, 0.42), transparent 44%);\r\n}\r\n.stage .wg-stars {\r\n  opacity: 0.66;\r\n}\r\n.eyebrow {\r\n  font-size: 13px;\r\n  letter-spacing: 0.02em;\r\n  color: var(--wg-ink);\r\n}\r\n.eyebrow .mode {\r\n  color: var(--wg-muted);\r\n}\r\n.mode {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  font-size: 11px;\r\n  font-weight: 500;\r\n  line-height: 1.3;\r\n  color: #eff8ff;\r\n  white-space: nowrap;\r\n}\r\n.mode:before {\r\n  content: '';\r\n  width: 6px;\r\n  height: 6px;\r\n  border-radius: 50%;\r\n  background: #84f5d5;\r\n  box-shadow: 0 0 8px rgba(58, 249, 194, 0.55);\r\n}\r\n.off .mode:before {\r\n  background: #9aa8ba;\r\n  box-shadow: none;\r\n}\r\n.current-meta {\r\n  display: flex;\r\n  flex-direction: column;\r\n  min-width: 0;\r\n}\r\n.current-meta h2 {\r\n  font-size: 19px;\r\n  font-weight: 650;\r\n  line-height: 1.3;\r\n  letter-spacing: 0.02em;\r\n  color: #f5faff;\r\n  white-space: nowrap;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n}\r\n.description {\r\n  margin-top: 3px;\r\n  font-size: 11.5px;\r\n  color: var(--wg-muted);\r\n  white-space: nowrap;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n}\r\n.preset-bar {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 7px;\r\n  min-height: 30px;\r\n  padding: 6px 8px 6px 10px;\r\n  border-radius: 10px;\r\n  background: rgba(95, 182, 240, 0.07);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n  color: var(--wg-muted);\r\n  font-size: 11.5px;\r\n}\r\n.preset-bar[hidden] {\r\n  display: none;\r\n}\r\n.preset-summary {\r\n  min-width: 0;\r\n  overflow: hidden;\r\n  text-overflow: ellipsis;\r\n  white-space: nowrap;\r\n}\r\n.preset-action {\r\n  flex: none;\r\n  height: 24px;\r\n  padding: 0 9px;\r\n  border-radius: 7px;\r\n  background: var(--wg-accent-soft);\r\n  color: #e9f8ff;\r\n  box-shadow: inset 0 0 0 1px rgba(155, 217, 255, 0.28);\r\n  font-size: 11px;\r\n  font-weight: 550;\r\n  white-space: nowrap;\r\n}\r\n.preset-action[hidden] {\r\n  display: none;\r\n}\r\n.preset-action:hover:not(:disabled) {\r\n  background: rgba(95, 182, 240, 0.26);\r\n  color: #fff;\r\n}\r\n.preset-action:disabled {\r\n  opacity: 0.65;\r\n  cursor: default;\r\n}\r\n.actions {\r\n  display: grid;\r\n  grid-template-columns: repeat(6, minmax(0, 1fr));\r\n  gap: 7px;\r\n}\r\n.action {\r\n  grid-column: span 2;\r\n  min-width: 0;\r\n  height: 32px;\r\n  padding: 0 6px;\r\n  border-radius: 9px;\r\n  gap: 5px;\r\n  background: rgba(255, 255, 255, 0.05);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n  color: #dbe9fc;\r\n  font-size: 11.5px;\r\n  font-weight: 500;\r\n  white-space: nowrap;\r\n}\r\n.action.wide {\r\n  grid-column: span 3;\r\n}\r\n.action svg {\r\n  width: 14px;\r\n  height: 14px;\r\n}\r\n.action:hover {\r\n  background: var(--wg-accent-soft);\r\n  box-shadow: inset 0 0 0 1px rgba(155, 217, 255, 0.32);\r\n  color: #fff;\r\n}\r\n.settings {\r\n  display: flex;\r\n  flex-direction: column;\r\n  gap: 9px;\r\n  padding-top: 11px;\r\n  border-top: 1px solid var(--wg-line);\r\n}\r\n.setting-row {\r\n  display: flex;\r\n  align-items: center;\r\n  justify-content: space-between;\r\n  gap: 8px;\r\n  min-height: 26px;\r\n}\r\n.toggle,\r\n.range {\r\n  cursor: pointer;\r\n  white-space: nowrap;\r\n}\r\n.toggle {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  color: #dfeafb;\r\n  font-size: 12.5px;\r\n  font-weight: 500;\r\n}\r\n.toggle input {\r\n  position: absolute;\r\n  opacity: 0;\r\n  pointer-events: none;\r\n}\r\n.toggle i {\r\n  display: flex;\r\n  align-items: center;\r\n  flex: none;\r\n  padding: 3px;\r\n  width: 34px;\r\n  height: 20px;\r\n  background: rgba(255, 255, 255, 0.16);\r\n  border-radius: 18px;\r\n  transition: background 0.18s ease;\r\n}\r\n.toggle i:before {\r\n  content: '';\r\n  height: 14px;\r\n  width: 14px;\r\n  background: #f4f9ff;\r\n  border-radius: 50%;\r\n  box-shadow: 0 1px 3px rgba(2, 8, 20, 0.4);\r\n  transition: transform 0.16s ease;\r\n}\r\n.toggle input:checked + i {\r\n  background: var(--wg-accent);\r\n}\r\n.toggle input:checked + i:before {\r\n  background: var(--wg-accent-ink);\r\n  transform: translateX(14px);\r\n}\r\n.scope {\r\n  display: flex;\r\n  flex: none;\r\n  padding: 2px;\r\n  gap: 2px;\r\n  border-radius: 9px;\r\n  background: var(--wg-well);\r\n  border: 1px solid var(--wg-line);\r\n}\r\n.scope button {\r\n  height: 22px;\r\n  padding: 0 8px;\r\n  border-radius: 6px;\r\n  color: var(--wg-muted);\r\n  font-size: 11px;\r\n  white-space: nowrap;\r\n}\r\n.scope button:hover {\r\n  color: var(--wg-ink);\r\n}\r\n.scope [aria-pressed='true'] {\r\n  color: #eefaff;\r\n  background: var(--wg-accent-soft);\r\n  box-shadow: inset 0 0 0 1px rgba(155, 217, 255, 0.26);\r\n}\r\n.range {\r\n  display: grid;\r\n  grid-template-columns: 42px minmax(0, 1fr) 38px;\r\n  align-items: center;\r\n  gap: 8px;\r\n  color: var(--wg-muted);\r\n  font-size: 12px;\r\n  min-height: 22px;\r\n}\r\n.range input {\r\n  width: 100%;\r\n  min-width: 0;\r\n  height: 4px;\r\n  margin: 0;\r\n  accent-color: var(--wg-accent);\r\n}\r\noutput {\r\n  color: #d7e7fa;\r\n  font-variant-numeric: tabular-nums;\r\n  font-size: 11.5px;\r\n  text-align: right;\r\n  min-width: 0;\r\n}\r\n.rotation {\r\n  display: inline-flex;\r\n  align-items: center;\r\n  gap: 6px;\r\n  color: var(--wg-muted);\r\n  font-size: 12px;\r\n}\r\n.rotation svg {\r\n  width: 14px;\r\n  height: 14px;\r\n}\r\nselect {\r\n  min-width: 68px;\r\n  padding: 4px 6px;\r\n  border-radius: 8px;\r\n  border: 1px solid var(--wg-line);\r\n  background: rgba(255, 255, 255, 0.05);\r\n  color: var(--wg-ink);\r\n  font-size: 12px;\r\n  cursor: pointer;\r\n}\r\noption {\r\n  background: #101e33;\r\n  color: var(--wg-ink);\r\n}\r\n#reset {\r\n  color: var(--wg-accent);\r\n  font-size: 11.5px;\r\n  padding: 4px;\r\n  border-radius: 6px;\r\n}\r\n#reset:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n.cinema {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 8px;\r\n  padding-top: 9px;\r\n  border-top: 1px solid var(--wg-line);\r\n  min-height: 30px;\r\n}\r\n.cinema .round {\r\n  width: 26px;\r\n  height: 26px;\r\n  background: rgba(255, 255, 255, 0.06);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n}\r\n.cinema .round:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n.cinema .round svg {\r\n  width: 13px;\r\n  height: 13px;\r\n}\r\n.cinema label {\r\n  flex: 1;\r\n  min-width: 0;\r\n  display: grid;\r\n  grid-template-columns: 54px minmax(0, 1fr) 38px;\r\n  align-items: center;\r\n  gap: 8px;\r\n  color: var(--wg-muted);\r\n  font-size: 12px;\r\n  white-space: nowrap;\r\n  cursor: pointer;\r\n}\r\n.cinema input {\r\n  width: 100%;\r\n  min-width: 0;\r\n  height: 4px;\r\n  margin: 0;\r\n  accent-color: var(--wg-accent);\r\n}\r\n\r\n/* ---------- shared media layers ---------- */\r\n.live-cover,\r\n.wg-live {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  pointer-events: none;\r\n  animation: appear 0.35s both;\r\n}\r\n.live-cover .wg-live {\r\n  object-position: 50% 35%;\r\n}\r\n.choose .wg-live {\r\n  border-radius: 12px;\r\n}\r\n.sample .wg-live {\r\n  z-index: -1;\r\n}\r\n.ocean {\r\n  position: absolute;\r\n  inset: 0;\r\n  width: 100%;\r\n  height: 100%;\r\n  object-fit: cover;\r\n  pointer-events: none;\r\n  z-index: -2;\r\n  object-position: 50% 12%;\r\n  transition: opacity 0.16s;\r\n}\r\n.bloom {\r\n  position: absolute;\r\n  left: 0;\r\n  top: 0;\r\n  width: 290px;\r\n  height: 290px;\r\n  background: radial-gradient(\r\n    circle,\r\n    rgba(164, 249, 255, 0.22),\r\n    rgba(121, 188, 255, 0.12) 32%,\r\n    transparent 69%\r\n  );\r\n  opacity: 0;\r\n  transition: opacity 0.32s;\r\n  z-index: 12;\r\n  pointer-events: none;\r\n  mix-blend-mode: screen;\r\n  will-change: transform;\r\n}\r\ndialog:hover .bloom {\r\n  opacity: 0.8;\r\n}\r\n\r\n/* ---------- peek, drop, toast, confirm ---------- */\r\n.peek,\r\n.drop {\r\n  display: none;\r\n}\r\n.peeking .panel {\r\n  display: none;\r\n}\r\n.peeking .ocean,\r\n.peeking .bloom {\r\n  display: none;\r\n}\r\n.peeking::backdrop {\r\n  background: transparent;\r\n  backdrop-filter: none;\r\n}\r\n.peeking .peek {\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 12px;\r\n  position: fixed;\r\n  bottom: 40px;\r\n  left: 50%;\r\n  transform: translateX(-50%);\r\n  padding: 8px;\r\n  background: rgba(13, 25, 44, 0.94);\r\n  border: 1px solid var(--wg-line-strong);\r\n  border-radius: 40px;\r\n  box-shadow: 0 10px 34px rgba(3, 9, 27, 0.4);\r\n  white-space: nowrap;\r\n}\r\n.peek .round {\r\n  width: 34px;\r\n  height: 34px;\r\n  color: #fff;\r\n  background: rgba(255, 255, 255, 0.07);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n}\r\n.peek .round:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n#return {\r\n  height: 34px;\r\n  padding: 0 14px;\r\n  border-radius: 18px;\r\n  font-size: 13px;\r\n  font-weight: 500;\r\n  color: #f0f8ff;\r\n}\r\n#return:hover {\r\n  background: var(--wg-accent-soft);\r\n}\r\n.drag .drop {\r\n  display: grid;\r\n  place-items: center;\r\n  position: absolute;\r\n  inset: 8px;\r\n  z-index: 20;\r\n  border: 2px dashed var(--wg-accent);\r\n  border-radius: 22px;\r\n  background: rgba(10, 24, 45, 0.9);\r\n  color: #eaf6ff;\r\n  font-size: 15px;\r\n  pointer-events: none;\r\n}\r\n[role='status']:not(:empty) {\r\n  position: absolute;\r\n  bottom: 28px;\r\n  left: 50%;\r\n  transform: translateX(-50%);\r\n  z-index: 40;\r\n  display: flex;\r\n  align-items: center;\r\n  gap: 9px;\r\n  max-width: min(90%, 620px);\r\n  padding: 9px 16px 9px 10px;\r\n  border-radius: 14px;\r\n  border: 1px solid var(--wg-line-strong);\r\n  background: #12233a;\r\n  box-shadow:\r\n    0 14px 44px rgba(2, 8, 20, 0.55),\r\n    inset 0 1px 0 rgba(255, 255, 255, 0.06);\r\n  color: var(--wg-ink);\r\n  font-size: 13px;\r\n  line-height: 1.4;\r\n  overflow-wrap: anywhere;\r\n  pointer-events: none;\r\n  animation: notice-in 0.22s ease-out both;\r\n}\r\n.notice-icon {\r\n  flex: none;\r\n  display: grid;\r\n  place-items: center;\r\n  width: 22px;\r\n  height: 22px;\r\n  border-radius: 50%;\r\n  background: rgba(132, 245, 213, 0.14);\r\n  color: #84f5d5;\r\n}\r\n.notice-icon svg {\r\n  width: 13px;\r\n  height: 13px;\r\n  stroke-width: 2.4;\r\n}\r\n.notice-text {\r\n  min-width: 0;\r\n}\r\n[role='status'][data-tone='info'] {\r\n  border-color: rgba(155, 217, 255, 0.36);\r\n}\r\n[role='status'][data-tone='info'] .notice-icon {\r\n  background: rgba(155, 217, 255, 0.16);\r\n  color: var(--wg-accent);\r\n}\r\n[role='status'][data-tone='error'] {\r\n  border-color: rgba(255, 179, 191, 0.36);\r\n  background: #251620;\r\n}\r\n[role='status'][data-tone='error'] .notice-icon {\r\n  background: rgba(255, 179, 191, 0.16);\r\n  color: var(--wg-danger);\r\n}\r\n@keyframes notice-in {\r\n  from {\r\n    opacity: 0;\r\n    translate: 0 8px;\r\n  }\r\n}\r\n#confirm {\r\n  width: min(360px, 90vw);\r\n  padding: 22px;\r\n  border-radius: 18px;\r\n  border: 1px solid var(--wg-line-strong);\r\n  background: #142236;\r\n  color: var(--wg-ink);\r\n  box-shadow: 0 24px 70px rgba(2, 8, 20, 0.6);\r\n}\r\n#confirm h3 {\r\n  font-size: 16px;\r\n  font-weight: 650;\r\n}\r\n#confirm p {\r\n  margin: 8px 0 18px;\r\n  color: #c6d7ec;\r\n  font-size: 13px;\r\n  line-height: 1.6;\r\n  overflow-wrap: anywhere;\r\n}\r\n#confirm div {\r\n  display: flex;\r\n  justify-content: flex-end;\r\n  gap: 10px;\r\n}\r\n#confirm button {\r\n  height: 34px;\r\n  padding: 0 14px;\r\n  border-radius: 9px;\r\n  font-size: 13px;\r\n}\r\n#cancel {\r\n  background: rgba(255, 255, 255, 0.055);\r\n  box-shadow: inset 0 0 0 1px var(--wg-line);\r\n}\r\n#remove {\r\n  background: var(--wg-danger);\r\n  color: #3a0b16;\r\n  font-weight: 600;\r\n}\r\n@keyframes appear {\r\n  from {\r\n    opacity: 0;\r\n  }\r\n  to {\r\n    opacity: 1;\r\n  }\r\n}\r\n\r\n/* ---------- responsive ---------- */\r\n@media (max-width: 970px) {\r\n  .bar button {\r\n    padding: 0 7px;\r\n  }\r\n  .bar button small {\r\n    display: none;\r\n  }\r\n  .library-search {\r\n    margin-left: 4px;\r\n  }\r\n  .grid {\r\n    grid-template-columns: repeat(auto-fill, minmax(min(175px, 100%), 1fr));\r\n  }\r\n}\r\n@media (max-width: 900px) {\r\n  .workspace {\r\n    grid-template-columns: minmax(0, 1fr) 268px;\r\n    gap: 14px;\r\n    padding: 14px 14px 16px 18px;\r\n  }\r\n}\r\n@media (max-width: 760px) {\r\n  .panel {\r\n    height: 94dvh;\r\n  }\r\n  .panel > header.topbar {\r\n    height: 62px;\r\n    padding: 0 14px;\r\n    gap: 8px;\r\n  }\r\n  .panel > header.topbar {\r\n    flex-wrap: wrap;\r\n    height: auto;\r\n    padding-block: 10px;\r\n  }\r\n  .library-search {\r\n    order: 2;\r\n    flex: 1 0 100%;\r\n    margin: 0;\r\n  }\r\n  .grid .dimensions {\r\n    display: none;\r\n  }\r\n  .grid .name {\r\n    bottom: 8px;\r\n  }\r\n  .grid.dense {\r\n    grid-template-columns: repeat(auto-fill, minmax(103px, 1fr));\r\n  }\r\n  .grid.dense article {\r\n    aspect-ratio: 1.18;\r\n  }\r\n  .grid.dense .name {\r\n    font-size: 10px;\r\n    left: 6px;\r\n    right: 6px;\r\n  }\r\n  .library-head {\r\n    margin-bottom: 9px;\r\n  }\r\n  .bar button {\r\n    padding-inline: 7px;\r\n  }\r\n  .workspace {\r\n    display: flex;\r\n    flex-direction: column;\r\n    gap: 14px;\r\n    padding: 12px 14px 16px;\r\n    overflow-y: auto;\r\n    overscroll-behavior: contain;\r\n  }\r\n  .current-panel {\r\n    order: 2;\r\n    overflow: visible;\r\n    flex: none;\r\n  }\r\n  .library {\r\n    order: 1;\r\n    flex: none;\r\n  }\r\n  .scroll {\r\n    overflow: visible;\r\n    flex: none;\r\n  }\r\n  .stage {\r\n    max-width: 360px;\r\n  }\r\n  .grid {\r\n    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));\r\n  }\r\n  .bar {\r\n    align-self: stretch;\r\n  }\r\n  .menu-panel {\r\n    position: fixed;\r\n    top: 66px;\r\n    right: 14px;\r\n    left: 14px;\r\n    width: auto;\r\n    max-width: 340px;\r\n    margin-left: auto;\r\n  }\r\n}\r\n@media (max-width: 600px) {\r\n  #create {\r\n    font-size: 12px;\r\n    padding: 0 8px;\r\n  }\r\n  .menu > summary.soft > svg:last-child {\r\n    display: none;\r\n  }\r\n  .menu > summary.soft {\r\n    padding: 0 10px;\r\n  }\r\n  .bar button {\r\n    padding-inline: 6px;\r\n  }\r\n  .density {\r\n    gap: 0;\r\n  }\r\n  .density button {\r\n    width: 26px;\r\n  }\r\n  .identity-text {\r\n    display: none;\r\n  }\r\n  .logo.brand {\r\n    width: 58px;\r\n    height: 34px;\r\n    border-radius: 10px;\r\n  }\r\n  .menu > summary {\r\n    height: 34px;\r\n    font-size: 12px;\r\n  }\r\n  .menu > summary.primary {\r\n    padding: 0 9px;\r\n  }\r\n  .menu > summary.soft {\r\n    padding: 0 8px;\r\n  }\r\n  .menu > summary.soft > span {\r\n    display: none;\r\n  }\r\n  .identity {\r\n    gap: 8px;\r\n  }\r\n  .current-panel {\r\n    padding: 12px;\r\n  }\r\n  .grid {\r\n    gap: 10px;\r\n  }\r\n  .current-meta h2 {\r\n    font-size: 18px;\r\n  }\r\n  .bar button {\r\n    gap: 4px;\r\n    padding: 0 7px;\r\n  }\r\n  .bar button small {\r\n    min-width: 16px;\r\n    height: 16px;\r\n    padding: 0 4px;\r\n    font-size: 10px;\r\n  }\r\n}\r\n@media (max-height: 620px) and (min-width: 761px) {\r\n  .panel > header.topbar {\r\n    height: 60px;\r\n  }\r\n  .workspace {\r\n    padding-top: 12px;\r\n    padding-bottom: 14px;\r\n  }\r\n  .current-panel {\r\n    gap: 8px;\r\n    padding: 11px;\r\n  }\r\n  .stage {\r\n    max-height: 132px;\r\n  }\r\n  .settings {\r\n    gap: 6px;\r\n    padding-top: 8px;\r\n  }\r\n  .cinema {\r\n    padding-top: 7px;\r\n  }\r\n}\r\n@media (hover: none) {\r\n  article .delete {\r\n    opacity: 0.9;\r\n  }\r\n}\r\n@media (prefers-reduced-motion: reduce) {\r\n  * {\r\n    animation: none !important;\r\n    transition: none !important;\r\n  }\r\n}\r\n";

  // src/canvas.ts
  function makeLayer(kind, file = -1) {
    return {
      kind,
      file,
      x: 50,
      y: 50,
      size: kind === "文字" ? 84 : kind === "图片" ? 420 : 240,
      angle: 0,
      opacity: 100,
      text: "漫游星海",
      ink: "#ffffff",
      font: "Microsoft YaHei UI",
      weight: 6,
      italic: false,
      spacing: 8,
      glow: kind === "光晕" ? 64 : 0,
      hidden: false,
      stroke: 0,
      edge: "#29365a",
      end: "#7dd3fc",
      gradientAngle: 135,
      fill: "solid",
      corner: 11,
      points: 5,
      stretch: 100,
      locked: false,
      glowColor: "#fff2c2",
      blend: kind === "光晕" ? "screen" : "source-over",
      flipX: false,
      flipY: false,
      align: "center",
      lineHeight: 130
    };
  }
  function compositeMode(value) {
    switch (value) {
      case "multiply":
      case "screen":
      case "overlay":
      case "soft-light":
      case "difference":
        return value;
      default:
        return "source-over";
    }
  }
  function newArt() {
    return {
      size: "2560x1440",
      photo: -1,
      top: "#182453",
      bottom: "#a875b7",
      angle: 90,
      zoom: 100,
      x: 50,
      y: 50,
      exposure: 100,
      saturation: 100,
      blur: 0,
      alpha: 100,
      particles: 65,
      glow: "#fff7db",
      transparent: false,
      guides: false,
      snap: true,
      fill: "linear",
      contrast: 100,
      hue: 0,
      starSize: 100,
      seed: 1,
      layers: []
    };
  }
  function dimensions(art) {
    const [w, h] = art.size.split("x").map(Number);
    if (!w || !h || w > 3840 || h > 3840 || w < 500 || h < 500) throw new Error("画幅不受支持");
    return [w, h];
  }
  function drawBase(ctx, art, img, w, h, scale) {
    if (!art.transparent) {
      const theta = art.angle * Math.PI / 180;
      const c = Math.cos(theta), s = Math.sin(theta);
      const span = (Math.abs(c * w) + Math.abs(s * h)) / 2;
      const g = art.fill === "radial" ? ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2) : ctx.createLinearGradient(w / 2 - c * span, h / 2 - s * span, w / 2 + c * span, h / 2 + s * span);
      g.addColorStop(0, art.top);
      g.addColorStop(1, art.bottom);
      ctx.fillStyle = art.fill === "solid" ? art.top : g;
      ctx.fillRect(0, 0, w, h);
    }
    if (img) {
      const f = Math.max(w / img.width, h / img.height) * art.zoom / 100;
      const width = img.width * f, height = img.height * f;
      ctx.save();
      ctx.filter = `brightness(${String(art.exposure)}%) contrast(${String(art.contrast)}%) hue-rotate(${String(art.hue)}deg) saturate(${String(art.saturation)}%) blur(${String(art.blur * scale)}px)`;
      ctx.globalAlpha = art.alpha / 100;
      ctx.drawImage(img, (w - width) * art.x / 100, (h - height) * art.y / 100, width, height);
      ctx.restore();
    }
    ctx.save();
    ctx.fillStyle = art.glow;
    ctx.shadowColor = art.glow;
    ctx.shadowBlur = 10 * scale;
    const r = art.starSize / 100;
    for (let i = 1; i <= art.particles; i++) {
      const x = w * (Math.sin(17 * i + art.seed - 1) * 0.47 + 0.5), y = h * (i * (13.8131 + (art.seed - 1) * 0.0473) % 1);
      ctx.globalAlpha = 0.3 + i % 7 / 12;
      ctx.beginPath();
      ctx.arc(x, y, (0.85 + i % 5 * 0.46) * r, 0, 2 * Math.PI);
      ctx.fill();
      if (i % 6 === 0) {
        ctx.fillRect(x - 9 * r, y - 0.65 * r, 18 * r, 1.3 * r);
        ctx.fillRect(x - 0.65 * r, y - 9 * r, 1.3 * r, 18 * r);
      }
    }
    ctx.restore();
  }
  function drawLayer(ctx, layer, img) {
    const n = layer.size;
    ctx.globalAlpha = layer.opacity / 100;
    ctx.fillStyle = layer.ink;
    if (layer.fill !== "solid") {
      const theta = layer.gradientAngle * Math.PI / 180;
      const c = Math.cos(theta), s = Math.sin(theta);
      const distance = (Math.abs(c) + Math.abs(s)) * n / 2;
      const gradient = layer.fill === "radial" ? ctx.createRadialGradient(0, 0, 0, 0, 0, n / 2) : ctx.createLinearGradient(-c * distance, -s * distance, c * distance, s * distance);
      gradient.addColorStop(0, layer.ink);
      gradient.addColorStop(1, layer.end);
      ctx.fillStyle = gradient;
    }
    ctx.shadowColor = layer.glowColor;
    ctx.shadowBlur = layer.glow * ctx.canvas.width / 1600;
    ctx.strokeStyle = layer.edge;
    ctx.lineWidth = layer.stroke;
    if (layer.kind === "文字") {
      ctx.font = `${layer.italic ? "italic " : ""}${String(layer.weight * 100)} ${String(n)}px ${fontName(layer.font)}`;
      ctx.letterSpacing = String(layer.spacing) + "px";
      ctx.textAlign = layer.align === "left" ? "left" : layer.align === "right" ? "right" : "center";
      ctx.textBaseline = "middle";
      const lines = layer.text.split("\n");
      let width = n;
      for (const line of lines) {
        width = Math.max(width, ctx.measureText(line).width);
      }
      const anchor = ctx.textAlign === "left" ? -width / 2 : ctx.textAlign === "right" ? width / 2 : 0;
      for (const [index, line] of lines.entries()) {
        const y = (index - (lines.length - 1) / 2) * n * (layer.lineHeight / 100);
        if (layer.stroke) ctx.strokeText(line, anchor, y);
        ctx.fillText(line, anchor, y);
      }
      return [width, lines.length * n * (layer.lineHeight / 100)];
    }
    if (img && layer.kind === "图片") {
      const height = n * img.height / img.width;
      ctx.drawImage(img, -n / 2, -height / 2, n, height);
      return [n, height];
    }
    if (layer.kind === "光晕") {
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, n / 2);
      grad.addColorStop(0, layer.ink);
      grad.addColorStop(1, layer.ink + "00");
      ctx.fillStyle = grad;
    }
    ctx.beginPath();
    if (layer.kind === "方块") ctx.roundRect(-n / 2, -n / 2, n, n, n * layer.corner / 100);
    else if (layer.kind === "星形" || layer.kind === "三角形" || layer.kind === "菱形") {
      const count = layer.kind === "星形" ? layer.points * 2 : layer.kind === "菱形" ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const radius = n * (layer.kind === "星形" && i % 2 ? 0.23 : 0.5);
        const theta = 2 * i * Math.PI / count - Math.PI / 2;
        const x = Math.cos(theta) * radius;
        const y = Math.sin(theta) * radius;
        if (!i) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    } else ctx.arc(0, 0, n / 2, 0, Math.PI * 2);
    ctx.fill();
    if (layer.stroke) ctx.stroke();
    return [n, n];
  }
  function draw(canvas, art, images, selected = -1, isFinal = false) {
    const [width, height] = dimensions(art);
    const scale = isFinal ? 1 : Math.min(1, 1440 / Math.max(width, height));
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("画布不可用");
    const factor = Math.min(canvas.width, canvas.height) / 900;
    const w = canvas.width / factor, h = canvas.height / factor;
    ctx.scale(factor, factor);
    drawBase(ctx, art, images[art.photo], w, h, factor);
    const hits = [];
    for (const [i, layer] of art.layers.entries()) {
      if (layer.hidden) continue;
      ctx.save();
      ctx.globalCompositeOperation = compositeMode(layer.blend);
      ctx.translate(w * layer.x / 100, h * layer.y / 100);
      ctx.rotate(layer.angle * Math.PI / 180);
      ctx.scale(layer.flipX ? -1 : 1, (layer.flipY ? -1 : 1) * layer.stretch / 100);
      const [lw, lh] = drawLayer(ctx, layer, images[layer.file]);
      if (!layer.locked)
        hits.unshift({ index: i, matrix: ctx.getTransform().inverse(), width: lw, height: lh });
      ctx.restore();
      if (i === selected && !isFinal) {
        ctx.save();
        ctx.translate(w * layer.x / 100, h * layer.y / 100);
        ctx.rotate(layer.angle * Math.PI / 180);
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffffca";
        ctx.setLineDash([10, 6]);
        const boxHeight = lh * layer.stretch / 100;
        ctx.strokeRect(-lw / 2 - 10, -boxHeight / 2 - 10, lw + 20, boxHeight + 20);
        ctx.restore();
      }
    }
    if (art.guides && !isFinal) {
      ctx.save();
      ctx.strokeStyle = "rgba(211, 239, 255, 0.34)";
      ctx.lineWidth = Math.max(0.75, 1.1 / factor);
      ctx.setLineDash([5 / factor, 6 / factor]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
      ctx.restore();
    }
    return hits;
  }
  function hitTest(hits, x, y) {
    const hit = hits.find((entry) => {
      const local = entry.matrix.transformPoint({ x, y });
      return Math.abs(local.x) < entry.width / 2 + 10 && Math.abs(local.y) < entry.height / 2 + 10;
    });
    return hit?.index ?? -1;
  }

  // src/studio.ts
  var tools = [
    ["文字", "text"],
    ["图片", "picture"],
    ["光晕", "sun"],
    ["圆形", "circle"],
    ["方块", "square"],
    ["星形", "star"],
    ["三角形", "triangle"],
    ["菱形", "diamond"]
  ];
  var palettes = [
    ["深海", "#122950", "#3a8db7"],
    ["薄荷", "#006465", "#9ce5c1"],
    ["落日", "#933655", "#ffc588"],
    ["暮色", "#182453", "#a875b7"]
  ];
  var basePanel = `<details class="studio-section" open><summary>背景与颜色</summary><div class="section-body">
 <div class="tools"><button class="soft" id="photo">更换底图</button><button class="soft" id="gradient">纯渐变</button></div>
 <div class="tools studio-presets" aria-label="渐变预设">${palettes.map(([name, from, to]) => `<button style="--palette:${from},${to}" data-palette="${name}">${name}</button>`).join("")}</div>
 <label class="field">渐变方式<select data-key="fill"><option value="linear">线性</option><option value="radial">径向</option><option value="solid">纯色</option></select></label>
 <div class="pair">${field("top", "起色")}${field("bottom", "终色")}</div>${range("angle", "角度", 0, 360, "°")}
 <label class="field studio-check"><input data-key="transparent" type="checkbox">透明底色（保留图片和星光）</label>
 <div class="photoOpts"><h4>底图调整</h4>${range("alpha", "不透明度", 0, 100, "%")}${range("zoom", "缩放", 50, 400, "%")}${range("x", "横向焦点", 0, 100, "%")}${range("y", "纵向焦点", 0, 100, "%")}${range("exposure", "亮度", 10, 200, "%")}${range("saturation", "饱和度", 0, 200, "%")}${range("contrast", "对比度", 0, 200, "%")}${range("hue", "色相", -180, 180, "°")}${range("blur", "柔焦", 0, 60, "px")}</div></div></details>
<details class="studio-section"><summary>星光效果</summary><div class="section-body">${field("glow", "星光颜色")}${range("particles", "数量", 0, 500)}${range("starSize", "大小", 20, 300, "%")}${range("seed", "分布", 1, 100)}</div></details>`;
  function layerPanel(layer) {
    const isText = layer.kind === "文字";
    const image = layer.kind === "图片";
    const shape = !image && !isText && layer.kind !== "光晕";
    const type = `<textarea maxlength="500" data-key="text" rows="3" aria-label="文字内容" placeholder="输入文字，按回车换行"></textarea>
    ${fontControls}${range("lineHeight", "行高", 90, 220, "%")}
    <label class="field">文字对齐<select data-key="align"><option value="left">左对齐</option><option value="center">居中</option><option value="right">右对齐</option></select></label>`;
    const fill = `<label class="field">填充<select data-key="fill"><option value="solid">纯色</option><option value="linear">线性渐变</option><option value="radial">径向渐变</option></select></label>
    <div class="pair">${field("ink", "起色")}${field("end", "终色")}</div>${range("gradientAngle", "渐变角度", 0, 360, "°")}`;
    return `${isText ? type : shape ? fill : image ? "" : field("ink", "光晕颜色")}
    ${layer.kind === "星形" ? range("points", "角数", 3, 12) : ""}
    ${layer.kind === "方块" ? range("corner", "圆角", 0, 50, "%") : ""}
    ${range("size", isText ? "字号" : "尺寸", 8, isText ? 400 : 2200, "px")}
    ${isText ? "" : range("stretch", "纵向拉伸", 10, 300, "%")}
    ${image ? `<div class="pair">${field("flipX", "水平翻转", "checkbox")}${field("flipY", "垂直翻转", "checkbox")}</div>` : ""}
    <h3>位置与旋转</h3>
    ${range("x", "横坐标", 0, 100, "%")}${range("y", "纵坐标", 0, 100, "%")}${range("angle", "旋转", -180, 180, "°")}
    <h3>外观</h3>
    <label class="field">混合模式<select data-key="blend"><option value="source-over">正常</option><option value="multiply">正片叠底</option><option value="screen">滤色</option><option value="overlay">叠加</option><option value="soft-light">柔光</option><option value="difference">差值</option></select></label>
    ${range("opacity", "不透明度", 0, 100, "%")}${field("glowColor", "发光颜色")}${range("glow", "发光强度", 0, 100, "px")}
    ${image ? "" : field("edge", "描边颜色") + range("stroke", "描边宽度", 0, 24, "px")}`;
  }
  function projectData(raw) {
    return !!raw && typeof raw === "object" && "files" in raw && Array.isArray(raw.files) && raw.files.every((f) => f instanceof Blob) && "art" in raw && !!raw.art && typeof raw.art === "object" && "layers" in raw.art && Array.isArray(raw.art.layers);
  }
  async function captureVideo(file, signal) {
    signal.throwIfAborted();
    const url = typeof file === "string" ? file : URL.createObjectURL(file);
    const video2 = document.createElement("video");
    video2.muted = true;
    video2.playsInline = true;
    video2.preload = "auto";
    video2.src = url;
    try {
      await new Promise((resolve, reject) => {
        let timeout = 0;
        const cleanup = () => {
          clearTimeout(timeout);
          video2.removeEventListener("loadeddata", loaded);
          video2.removeEventListener("error", failed);
          signal.removeEventListener("abort", cancelled);
        };
        const loaded = () => {
          cleanup();
          resolve();
        };
        const failed = () => {
          cleanup();
          reject(new Error("视频首帧读取失败"));
        };
        const cancelled = () => {
          cleanup();
          reject(new Error("工作台已关闭"));
        };
        timeout = window.setTimeout(failed, 2e4);
        video2.addEventListener("loadeddata", loaded, { once: true });
        video2.addEventListener("error", failed, { once: true });
        signal.addEventListener("abort", cancelled, { once: true });
        video2.load();
      });
      signal.throwIfAborted();
      if (!video2.videoWidth || !video2.videoHeight) throw new Error("视频首帧读取失败");
      const canvas = document.createElement("canvas");
      canvas.width = video2.videoWidth;
      canvas.height = video2.videoHeight;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("无法读取视频");
      ctx.drawImage(video2, 0, 0);
      return await new Promise((resolve, reject) => {
        canvas.toBlob((data) => {
          if (data) resolve(data);
          else reject(new Error("视频截帧失败"));
        });
      });
    } finally {
      video2.pause();
      video2.removeAttribute("src");
      video2.load();
      if (typeof file !== "string") URL.revokeObjectURL(url);
    }
  }
  function pack(art, files) {
    const project = { art: structuredClone(art), files: [] };
    const used = /* @__PURE__ */ new Map();
    function remap(index) {
      const file = files[index];
      if (!file) return -1;
      if (!used.has(index)) used.set(index, project.files.push(file) - 1);
      return used.get(index) ?? -1;
    }
    project.art.photo = remap(art.photo);
    for (const layer of project.art.layers) layer.file = remap(layer.file);
    return project;
  }
  async function png(art, images, title) {
    const canvas = document.createElement("canvas");
    draw(canvas, art, images, -1, true);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((data) => {
        if (data) resolve(new File([data], title + ".png", { type: "image/png" }));
        else reject(new Error("图片生成失败"));
      });
    });
  }
  async function studio(work) {
    const { root, item, signal, db, notify } = work;
    root.innerHTML = heading(
      "壁纸工作台",
      `<button class="soft" id="export">${icon("download")}导出 PNG</button><button class="primary" id="saveArt">另存并应用</button>`
    ) + `
 <div class="studio-layout">
 <aside class="studio-tools">
  <div class="studio-add"><div class="studio-section-heading">添加图层</div>
   <div class="studio-add-grid">${tools.map(([name, symbol]) => `<button class="studio-add-button" data-add="${name}">${icon(symbol)}${name}</button>`).join("")}</div>
  </div>
  <div class="stack">
   <div class="studio-section-heading"><span>图层 <span class="studio-count" id="layerCount">0</span></span>
    <div class="layer-actions">${button("up", "up", "上移")}${button("down", "down", "下移")}${button("copy", "copy", "复制")}${button("cut", "remove", "删除")}</div>
   </div>
   <div id="layers"></div>
  </div>
  <div class="studio-alignment">
   <div class="studio-section-heading">对齐到画布</div>
   <div class="align-grid">${["左对齐", "水平居中", "右对齐", "顶对齐", "垂直居中", "底对齐"].map((label, i) => `<button data-align="${String(i)}" title="${label}" aria-label="${label}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${i % 3 === 1 ? "M11 2h2v20h-2zM4 6h16v4H4zM7 14h10v4H7z" : "M3 2h2v20H3zM7 6h14v4H7zM7 14h9v4H7z"}"/></svg></button>`).join("")}</div>
   <label class="studio-check"><input data-key="guides" type="checkbox">中心辅助线</label>
   <label class="studio-check" title="按住 Alt 可临时关闭吸附"><input data-key="snap" type="checkbox">吸附到 5% 网格</label>
  </div>
 </aside>
 <main class="desk studio-desk">
 <div class="studio-toolbar"><input id="title" type="text" aria-label="作品名称" placeholder="作品名称" maxlength="48"><label class="studio-size-label">画布<select id="format" aria-label="常用画布尺寸"><option value="1920x1080">1920 × 1080 · 16:9</option><option value="2560x1440">2560 × 1440 · 2K</option><option value="3840x2160">3840 × 2160 · 4K</option><option value="3440x1440">3440 × 1440 · 超宽</option><option value="1440x1440">1440 × 1440 · 方形</option><option value="1080x1920">1080 × 1920 · 手机</option><option value="custom">自定义</option></select></label><label class="studio-dimension">宽 <input id="width" type="number" min="500" max="3840" step="1" aria-label="画布宽度"> px</label><span class="studio-size-mark">×</span><label class="studio-dimension">高 <input id="height" type="number" min="500" max="3840" step="1" aria-label="画布高度"> px</label><label class="studio-check studio-lock"><input id="lockRatio" type="checkbox" checked><span>锁定比例</span></label></div>
 <div class="studio-canvas-area"><div class="board"><canvas tabindex="0" aria-label="壁纸画布。点击选择图层，拖动调整位置"></canvas></div><div class="studio-canvas-foot"><span id="canvasSummary"></span><span class="spacer"></span><button class="zoom-control" id="zoomOut" aria-label="缩小画布">−</button><output id="zoomValue">100%</output><button class="zoom-control" id="zoomIn" aria-label="放大画布">＋</button><button class="zoom-control" id="zoomFit">适应画布</button></div></div>
 <div class="studio-status"><span id="hint">拖动图层 · 空格平移 · Alt 自由移动</span><button id="undo" class="soft" title="Ctrl + Z">${icon("undo")}撤销</button><button id="redo" class="soft" title="Ctrl + Shift + Z">${icon("redo")}重做</button></div>
 </main>
 <aside class="studio-controls">
  <div class="studio-inspector-head">${icon("style")}<strong id="inspectorTitle">画布属性</strong><span class="spacer"></span><button class="studio-add-background" id="base">背景设置</button></div>
  <div id="props" class="studio-properties"></div>
 </aside>
 </div><input hidden id="bitmap" type="file" accept=".png,.webp,.jpg,.jpeg,.avif,.gif">`;
    const title = find(root, "#title", HTMLInputElement);
    const format = find(root, "#format", HTMLSelectElement);
    const widthInput = find(root, "#width", HTMLInputElement);
    const heightInput = find(root, "#height", HTMLInputElement);
    const canvasSummary = find(root, "#canvasSummary");
    const zoomValue = find(root, "#zoomValue", HTMLOutputElement);
    const lockRatio = find(root, "#lockRatio", HTMLInputElement);
    const canvas = find(root, "canvas", HTMLCanvasElement);
    const btn = (id) => find(root, "#" + id, HTMLButtonElement);
    const props = find(root, "#props");
    const bitmap = find(root, "#bitmap", HTMLInputElement);
    const files = [];
    const images = [];
    let art = newArt();
    let selected = -1;
    let isPhoto = false;
    let hits = [];
    let canvasZoom = 100;
    let canvasPanX = 0;
    let canvasPanY = 0;
    let isSpaceHeld = false;
    const past = [], future = [];
    let before = structuredClone(art);
    signal.addEventListener(
      "abort",
      () => {
        images.forEach((img) => {
          img.close();
        });
      },
      { once: true }
    );
    async function addImage(file) {
      if (file.size > maxBytes || file.type === "image/svg+xml") throw new Error("不支持该图片");
      const img = await createImageBitmap(file);
      if (signal.aborted) {
        img.close();
        signal.throwIfAborted();
      }
      images.push(img);
      return files.push(file) - 1;
    }
    root.inert = true;
    try {
      title.value = item.name + " · 新作";
      if (item.project) {
        const project = await readProject(db, item.id);
        if (!projectData(project)) throw new Error("工程缺失");
        for (const file of project.files) await addImage(file);
        art = {
          ...newArt(),
          ...project.art,
          layers: project.art.layers.map((layer) => ({ ...makeLayer(layer.kind, layer.file), ...layer }))
        };
        title.value = item.name + " · 副本";
        selected = art.layers.length - 1;
      } else if (!item.isVideo) {
        const source = item.source ?? linkedURL(item.linked);
        const photo = source ? await (await fetch(source, { signal })).blob() : await readFile(db, item.id);
        art.photo = await addImage(photo);
      } else {
        notify("正在读取视频首帧…", "info");
        const source = item.source ?? linkedURL(item.linked);
        const frame = await captureVideo(source || await readFile(db, item.id), signal);
        art.photo = await addImage(frame);
        notify("已将视频首帧设为静态底图");
      }
    } catch {
      if (!signal.aborted) notify("无法读取原始素材，已打开空白画布", "info");
    } finally {
      root.inert = false;
    }
    if (signal.aborted) return;
    before = structuredClone(art);
    function paint() {
      hits = draw(canvas, art, images, selected);
      canvas.style.transform = `translate(${String(canvasPanX)}px, ${String(canvasPanY)}px) scale(${String(canvasZoom / 100)})`;
      zoomValue.value = String(canvasZoom) + "%";
      canvasSummary.textContent = art.size.split("x").join(" × ") + " px" + (art.transparent ? " · 透明 PNG" : "");
      btn("undo").disabled = !past.length;
      btn("redo").disabled = !future.length;
    }
    function commit() {
      if (JSON.stringify(art) === JSON.stringify(before)) return;
      past.push(before);
      if (past.length > 60) past.shift();
      future.length = 0;
      before = structuredClone(art);
      paint();
    }
    function history(from, to) {
      commit();
      const previous = from.pop();
      if (!previous) return;
      to.push(art);
      art = previous;
      before = structuredClone(art);
      selected = Math.min(selected, art.layers.length - 1);
      display();
    }
    function refreshNames() {
      const list = find(root, "#layers");
      list.replaceChildren();
      find(root, "#layerCount").textContent = String(art.layers.length);
      for (let i = art.layers.length - 1; i >= -1; i--) {
        const layer = art.layers[i];
        const row = document.createElement("div");
        const choose = document.createElement("button");
        choose.className = "studio-layer-name";
        const symbol = tools.find(([name]) => name === layer?.kind)?.[1] ?? "layers";
        choose.innerHTML = `<span class="studio-layer-icon">${icon(symbol)}</span>`;
        choose.setAttribute("aria-pressed", String(selected === i));
        const label = document.createElement("span");
        label.className = "studio-layer-label";
        label.textContent = layer ? layer.kind === "文字" ? layer.text.split("\n")[0] || "文字" : layer.kind : "背景";
        choose.append(label);
        if (layer?.hidden) choose.classList.add("is-hidden");
        choose.onclick = () => {
          selected = i;
          display();
        };
        row.classList.toggle("is-selected", selected === i);
        row.append(choose);
        if (layer) {
          for (const key3 of ["locked", "hidden"]) {
            const action = document.createElement("button");
            action.className = "studio-layer-toggle";
            action.innerHTML = key3 === "locked" ? icon(layer.locked ? "lock" : "unlock") : icon(layer.hidden ? "hide" : "eye");
            action.title = key3 === "locked" ? layer.locked ? "解锁图层" : "锁定图层" : layer.hidden ? "显示图层" : "隐藏图层";
            action.setAttribute("aria-label", action.title);
            action.setAttribute("aria-pressed", String(layer[key3]));
            action.onclick = () => {
              layer[key3] = !layer[key3];
              commit();
              display();
            };
            row.append(action);
          }
        }
        list.append(row);
      }
    }
    function display() {
      refreshNames();
      const layer = art.layers[selected];
      const editable = !!layer && !layer.locked;
      btn("copy").disabled = !layer;
      btn("cut").disabled = !editable;
      btn("up").disabled = !editable || selected === art.layers.length - 1;
      btn("down").disabled = !editable || selected < 1;
      for (const node of root.querySelectorAll("[data-align]"))
        node.disabled = !editable || layer.hidden;
      find(root, "#inspectorTitle").textContent = layer ? layer.kind + (layer.locked ? " · 已锁定" : "属性") : "画布属性";
      btn("base").hidden = !layer;
      props.inert = !!layer?.locked;
      format.value = art.size;
      if (!format.value) format.value = "custom";
      const [width, height] = art.size.split("x");
      widthInput.value = width ?? "";
      heightInput.value = height ?? "";
      props.innerHTML = layer ? layerPanel(layer) : basePanel;
      if (!layer) {
        btn("photo").onclick = () => {
          isPhoto = true;
          bitmap.click();
        };
        btn("gradient").onclick = () => {
          art.photo = -1;
          art.transparent = false;
          commit();
          display();
        };
        find(props, ".photoOpts").hidden = art.photo < 0;
        for (const palette of root.querySelectorAll("[data-palette]"))
          palette.onclick = () => {
            const colors = palettes.find(([name]) => name === palette.dataset.palette);
            if (!colors) return;
            art.top = colors[1];
            art.bottom = colors[2];
            art.transparent = false;
            if (art.fill === "solid") art.fill = "linear";
            art.photo = -1;
            commit();
            display();
          };
      }
      bindFields(props, layer ?? art, (key3) => {
        if (key3 === "text") refreshNames();
        paint();
      });
      props.onchange = commit;
      for (const control of root.querySelectorAll(".studio-alignment [data-key]")) {
        control.checked = Boolean(Reflect.get(art, control.dataset.key ?? ""));
        control.onchange = () => {
          Reflect.set(art, control.dataset.key ?? "", control.checked);
          commit();
        };
      }
      paint();
    }
    for (const node of root.querySelectorAll("[data-align]")) {
      node.onclick = () => {
        const layer = art.layers[selected];
        const hit = hits.find((h) => h.index === selected);
        if (!layer || !hit) return;
        const matrix = hit.matrix.inverse();
        const marginX = Math.min(
          50,
          (Math.abs(matrix.a) * hit.width + Math.abs(matrix.c) * hit.height) * 50 / canvas.width
        );
        const marginY = Math.min(
          50,
          (Math.abs(matrix.b) * hit.width + Math.abs(matrix.d) * hit.height) * 50 / canvas.height
        );
        const alignment = Number(node.dataset.align);
        if (alignment < 3) layer.x = alignment === 0 ? marginX : alignment === 1 ? 50 : 100 - marginX;
        else layer.y = alignment === 3 ? marginY : alignment === 4 ? 50 : 100 - marginY;
        commit();
        display();
      };
    }
    canvas.ondblclick = () => {
      selected = -1;
      display();
    };
    function add(layer) {
      selected = art.layers.push(layer) - 1;
      commit();
      display();
      find(root, ".studio-controls").scrollTop = 0;
    }
    function move(step) {
      const pos = selected + step;
      if (pos < 0 || pos >= art.layers.length || selected < 0) return;
      const layer = art.layers.splice(selected, 1)[0];
      if (layer) {
        art.layers.splice(pos, 0, layer);
        selected = pos;
        commit();
        display();
      }
    }
    async function upload(file) {
      const shouldReplace = isPhoto;
      try {
        const id = await addImage(file);
        if (shouldReplace) {
          art.photo = id;
          selected = -1;
          commit();
          display();
        } else add(makeLayer("图片", id));
      } catch {
        if (!signal.aborted) notify("无法载入图片，请检查格式或大小", "error");
      }
    }
    bitmap.onchange = () => {
      const file = bitmap.files?.[0];
      if (file) void upload(file);
      bitmap.value = "";
    };
    for (const node of root.querySelectorAll("[data-add]"))
      node.onclick = () => {
        const kind = node.dataset.add ?? "文字";
        if (kind === "图片") {
          isPhoto = false;
          bitmap.click();
        } else add(makeLayer(kind));
      };
    btn("undo").onclick = () => {
      history(past, future);
    };
    btn("redo").onclick = () => {
      history(future, past);
    };
    btn("base").onclick = () => {
      selected = -1;
      display();
    };
    btn("up").onclick = () => {
      move(1);
    };
    btn("down").onclick = () => {
      move(-1);
    };
    btn("copy").onclick = () => {
      const layer = art.layers[selected];
      if (layer)
        add({ ...layer, locked: false, x: Math.min(100, layer.x + 4), y: Math.min(100, layer.y + 5) });
    };
    btn("cut").onclick = () => {
      art.layers.splice(selected, 1);
      selected--;
      commit();
      display();
    };
    function setCanvasSize(width, height) {
      art.size = String(width) + "x" + String(height);
      display();
      commit();
    }
    function editCanvasDimension(axis) {
      const input = axis === "width" ? widthInput : heightInput;
      const original = dimensions(art);
      const ratio = original[0] / original[1];
      const entered = Math.max(
        500,
        Math.min(3840, Math.round(input.valueAsNumber || original[axis === "width" ? 0 : 1]))
      );
      let [width, height] = original;
      if (axis === "width") {
        width = entered;
        if (lockRatio.checked) height = Math.round(width / ratio);
      } else {
        height = entered;
        if (lockRatio.checked) width = Math.round(height * ratio);
      }
      if (width < 500 || height < 500 || width > 3840 || height > 3840) {
        notify("画布边长需为 500–3840 px，请调整比例", "error");
        display();
        return;
      }
      setCanvasSize(width, height);
    }
    format.onchange = () => {
      if (format.value === "custom") {
        lockRatio.checked = false;
        widthInput.select();
        return;
      }
      const [width, height] = format.value.split("x").map(Number);
      if (width && height) setCanvasSize(width, height);
    };
    widthInput.onchange = () => {
      editCanvasDimension("width");
    };
    heightInput.onchange = () => {
      editCanvasDimension("height");
    };
    function setZoom(value) {
      canvasZoom = Math.max(25, Math.min(200, value));
      paint();
    }
    btn("zoomOut").onclick = () => {
      setZoom(canvasZoom - 10);
    };
    btn("zoomIn").onclick = () => {
      setZoom(canvasZoom + 10);
    };
    btn("zoomFit").onclick = () => {
      canvasZoom = 100;
      canvasPanX = 0;
      canvasPanY = 0;
      paint();
    };
    find(root, ".board").addEventListener(
      "wheel",
      (event) => {
        if (!event.ctrlKey && !event.metaKey) return;
        event.preventDefault();
        setZoom(canvasZoom + (event.deltaY < 0 ? 10 : -10));
      },
      { passive: false }
    );
    canvas.onpointerdown = (e) => {
      if (e.button !== 0 && e.button !== 1) return;
      if (isSpaceHeld || e.button === 1) {
        const startX = e.clientX;
        const startY = e.clientY;
        const originX = canvasPanX;
        const originY = canvasPanY;
        canvas.setPointerCapture(e.pointerId);
        canvas.onpointermove = (ev) => {
          canvasPanX = originX + ev.clientX - startX;
          canvasPanY = originY + ev.clientY - startY;
          paint();
        };
        canvas.onlostpointercapture = () => {
          canvas.onpointermove = null;
        };
        return;
      }
      const rect = canvas.getBoundingClientRect();
      selected = hitTest(
        hits,
        (e.clientX - rect.left) * canvas.width / rect.width,
        (e.clientY - rect.top) * canvas.height / rect.height
      );
      display();
      const layer = art.layers[selected];
      if (!layer) return;
      const { x, y } = layer;
      canvas.setPointerCapture(e.pointerId);
      canvas.onpointermove = (ev) => {
        const clamp2 = (v) => Math.max(0, Math.min(100, Math.round(v * 10) / 10));
        const nextX = clamp2(x + (ev.clientX - e.clientX) * 100 / rect.width);
        const nextY = clamp2(y + (ev.clientY - e.clientY) * 100 / rect.height);
        layer.x = art.snap && !ev.altKey ? clamp2(Math.round(nextX / 5) * 5) : nextX;
        layer.y = art.snap && !ev.altKey ? clamp2(Math.round(nextY / 5) * 5) : nextY;
        paint();
      };
      canvas.onlostpointercapture = () => {
        canvas.onpointermove = null;
        commit();
        display();
      };
    };
    root.addEventListener(
      "keydown",
      (e) => {
        if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement)
          return;
        if ((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase())) {
          e.preventDefault();
          btn(e.shiftKey || e.key === "y" ? "redo" : "undo").click();
          return;
        }
        if (e.key === " " && !e.repeat) {
          isSpaceHeld = true;
          e.preventDefault();
        }
        const layer = art.layers[selected];
        if (layer?.locked) return;
        if (layer && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
          e.preventDefault();
          const step = e.shiftKey ? 5 : 0.5;
          if (e.key === "ArrowLeft") layer.x = Math.max(0, layer.x - step);
          if (e.key === "ArrowRight") layer.x = Math.min(100, layer.x + step);
          if (e.key === "ArrowUp") layer.y = Math.max(0, layer.y - step);
          if (e.key === "ArrowDown") layer.y = Math.min(100, layer.y + step);
          commit();
          display();
        }
        if (layer && ["Delete", "Backspace"].includes(e.key)) {
          e.preventDefault();
          art.layers.splice(selected, 1);
          selected = -1;
          commit();
          display();
        }
      },
      { signal }
    );
    root.addEventListener(
      "keyup",
      (e) => {
        if (e.key === " ") isSpaceHeld = false;
      },
      { signal }
    );
    async function finish(isExport) {
      root.inert = true;
      try {
        const file = await png(art, images, title.value.trim() || "我的壁纸");
        signal.throwIfAborted();
        if (isExport) {
          const link = document.createElement("a");
          link.href = URL.createObjectURL(file);
          link.download = file.name;
          link.click();
          window.setTimeout(() => {
            URL.revokeObjectURL(link.href);
          }, 3e4);
          notify("已导出 PNG：" + file.name);
          return;
        }
        const entry = await inspect(file, signal);
        entry.project = true;
        await updateLibrary(db, entry, file, pack(art, files));
        await work.accept([entry]);
        notify("作品和图层已保存，可从「作品」中继续编辑");
      } catch {
        if (!signal.aborted)
          notify(isExport ? "导出失败，请重试" : "保存失败，请检查本地空间或尝试较小画幅", "error");
      } finally {
        root.inert = false;
      }
    }
    btn("export").onclick = () => {
      void finish(true);
    };
    btn("saveArt").onclick = () => {
      void finish(false);
    };
    display();
  }

  // src/skin.ts
  var targets = /* @__PURE__ */ new Map([
    ["对话输入框", "[data-composer-card]"],
    ["顶部操作栏", "[data-wg-titlebar-strip]"],
    ["左侧边栏", '[data-slot="sidebar"] > div'],
    ["首页标题", '[class*="_titleGroup"] > span:first-child'],
    ["聊天背景", "[data-phase]"],
    ["用户气泡", "[data-message-bubble]"],
    ["助手回复", "[data-chat-flow-kind] [data-markdown-variant]"],
    ["侧栏按钮", '[data-slot="sidebar"] :is(button,[role=button])'],
    ["输入区按钮", "[data-composer-card] button"],
    ["编辑区", "[contenteditable=true],textarea"],
    ["代码块", "pre"],
    ["链接", "[data-phase] a"],
    ["菜单", "[role=menu],[role=listbox]"],
    ["弹窗", "[role=dialog],dialog"],
    ["右侧面板", "[data-rightbar-col]"],
    ["底部面板", "[data-shell-bottom]"],
    ["全局按钮", "button,[role=button]"],
    ["全局字体", "[data-slot=root]"]
  ]);
  var glass = {
    hasSurface: true,
    hasGradient: false,
    fill: "#f5faff",
    fill2: "#c7e8ff",
    gradientAngle: 135,
    opacity: 44,
    blur: 22,
    radius: 21,
    border: 1,
    edge: "#ffffff",
    line: 51,
    shadow: 14,
    hasType: false,
    font: "Microsoft YaHei UI",
    ink: "#17263e",
    size: 15,
    weight: 4,
    italic: false,
    spacing: 0
  };
  function tint(hex2, amount) {
    return hex2 + Math.round(255 * amount / 100).toString(16).padStart(2, "0");
  }
  function surface(style, s) {
    if (!s.hasSurface) return;
    if (s.hasGradient) {
      style.setProperty("background-color", "transparent", "important");
      style.setProperty(
        "background-image",
        "linear-gradient(" + String(s.gradientAngle) + "deg, " + tint(s.fill, s.opacity) + ", " + tint(s.fill2, s.opacity) + ")",
        "important"
      );
    } else {
      style.setProperty("background-color", tint(s.fill, s.opacity), "important");
      style.setProperty("background-image", "none", "important");
    }
    style.setProperty("backdrop-filter", "blur(" + String(s.blur) + "px) saturate(1.25)", "important");
    style.setProperty("border", String(s.border) + "px solid " + tint(s.edge, s.line), "important");
    style.setProperty("border-radius", String(s.radius) + "px", "important");
    style.setProperty("box-shadow", "0 8px 32px " + tint("#0e1835", s.shadow), "important");
  }
  function typography(style, s) {
    if (!s.hasType) return;
    style.setProperty("color", s.ink, "important");
    style.setProperty("font-family", fontName(s.font), "important");
    style.setProperty("font-size", String(s.size) + "px", "important");
    style.setProperty("font-style", s.italic ? "italic" : "normal", "important");
    style.setProperty("font-weight", String(s.weight * 100), "important");
    style.setProperty("letter-spacing", String(s.spacing) + "px", "important");
  }

  // src/sample.ts
  function quote(value) {
    return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  }
  function icon2(paths2) {
    return '<span class="pv-icon"><svg viewBox="0 0 16 16" aria-hidden="true">' + paths2 + "</span>";
  }
  var plus = icon2('<path d="M8 3v10M3 8h10"/>');
  var chevron = icon2('<path d="m4 6 4 4 4-4"/>');
  var arrowUp = icon2('<path d="M8 13V3M4 7l4-4 4 4"/>');
  var shield = icon2('<path d="M8 2 13 4v3.5c0 3-2.2 5.2-5 6.5-2.8-1.3-5-3.5-5-6.5V4z"/>');
  var plug = icon2('<path d="M6 3v4M10 3v4M4.5 7h7v2a3.5 3.5 0 0 1-7 0zM8 12.5V15"/>');
  var grid = icon2(
    '<rect x="2.5" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="9" y="2.5" width="4.5" height="4.5" rx="1"/><rect x="2.5" y="9" width="4.5" height="4.5" rx="1"/><rect x="9" y="9" width="4.5" height="4.5" rx="1"/>'
  );
  var clock = icon2('<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2 1.3"/>');
  var more = icon2(
    '<circle cx="3" cy="8" r=".9" fill="currentColor"/><circle cx="8" cy="8" r=".9" fill="currentColor"/><circle cx="13" cy="8" r=".9" fill="currentColor"/>'
  );
  var folder = icon2('<path d="M2.5 4.5h4l1.2 1.6h5.8v6.4h-11z"/>');
  var chat = icon2('<path d="M3 4.2h10v6.6H7.4L4.6 13v-2.2H3z"/>');
  var copy = icon2('<rect x="5" y="5" width="8" height="8" rx="1.5"/><path d="M3 11V3h8"/>');
  var check = icon2('<path d="m3 8 3.2 3.2L13 4.5"/>');
  var templates = {
    对话输入框: `<div class="pv-composer" data-skin>
 <div class="pv-composer-input"><span class="pv-placeholder">给 DeepSeek 发送消息</span><i class="pv-caret"></i></div>
 <div class="pv-composer-row">${plus}<span class="pv-chip">${shield}完全访问${chevron}</span><span class="pv-chip">设计台 · DeepSeek-V4.1-Flash</span><span class="pv-send">${arrowUp}</span></div>
</div>`,
    顶部操作栏: `<div class="pv-titlebar" data-skin><span class="pv-menu-label">应用</span><span class="pv-menu-label">编辑</span><span class="pv-menu-spacer"></span><span class="pv-win">−</span><span class="pv-win">□</span><span class="pv-win">×</span></div>`,
    左侧边栏: `<div class="pv-side" data-skin>
 <div class="pv-brand"><i class="pv-brandmark"></i><b>deepseek</b><em>HARNESS</em></div>
 <div class="pv-newchat">${plus}新会话</div>
 <div class="pv-navrow">${plug}插件</div>
 <div class="pv-navrow">${grid}插件市场</div>
 <div class="pv-navrow">${clock}自动化任务</div>
 <div class="pv-sidelabel">工作区</div>
 <div class="pv-navrow">${folder}dsh-whale-gallery-source</div>
 <div class="pv-navrow pv-on">${chat}修复组件点选后内容显示与样式…</div>
</div>`,
    首页标题: `<div class="pv-hero"><span class="pv-hero-title" data-skin>探索未至之境</span><span class="pv-hero-sub">与 DeepSeek 开始对话</span></div>`,
    聊天背景: `<div class="pv-chatbg" data-skin>
 <div class="pv-chatbg-title">聊天背景</div>
 <div class="pv-chatbg-bubble pv-chatbg-me">这是一段用户消息</div>
 <div class="pv-chatbg-bubble">这是助手回复区域的内容</div>
 <div class="pv-chatbg-input">给 DeepSeek 发送消息</div>
</div>`,
    用户气泡: `<div class="pv-turn pv-turn-user"><div class="pv-bubble" data-skin>帮我把这份周报整理成三条重点</div></div>`,
    助手回复: `<div class="pv-md" data-skin><p>当然可以，我先按「进展、风险、下一步」来梳理：</p><ul><li>本周完成：样式编辑器与组件实景预览。</li><li>风险：需要留意高对比度材质下的可读性。</li></ul><p>需要的话，我可以再压缩成三条要点。</p></div>`,
    侧栏按钮: `<div class="pv-side pv-side-buttons">
 <div class="pv-newchat" data-skin>${plus}新会话</div>
 <div class="pv-navrow pv-button" data-skin>${plug}插件</div>
 <div class="pv-navrow pv-button" data-skin>${grid}插件市场</div>
 <div class="pv-navrow pv-button" data-skin>${clock}自动化任务</div>
 <div class="pv-navrow pv-button" data-skin>${more}更多</div>
</div>`,
    输入区按钮: `<div class="pv-composer pv-toolbar-wrap"><div class="pv-composer-row"><span class="pv-circle" data-skin>${plus}</span><span class="pv-chip" data-skin>${shield}完全访问${chevron}</span><span class="pv-chip" data-skin>设计台</span><span class="pv-chip" data-skin>DeepSeek-V4.1-Flash${chevron}</span><span class="pv-send" data-skin>${arrowUp}</span></div></div>`,
    编辑区: `<div class="pv-editor" data-skin><span>帮我写一封项目进展同步邮件，重点说明本周交付与下周计划…</span><i class="pv-caret"></i></div>`,
    代码块: `<div class="pv-code"><div class="pv-code-head"><span>TypeScript</span><span>${copy}复制</span></div><pre data-skin><code>const greeting = (name: string) =&gt; \`你好，\${name}\`
console.log(greeting('DeepSeek'))</code></pre></div>`,
    链接: `<p class="pv-paragraph">需要接口说明时，可以查看 <a class="pv-link" data-skin>DeepSeek 开放平台文档</a>，里面有完整的参数与示例。</p>`,
    菜单: `<div class="pv-menu" data-skin><div class="pv-menu-item"><span>复制</span><kbd>Ctrl C</kbd></div><div class="pv-menu-item"><span>引用到新对话</span></div><div class="pv-menu-item"><span>分享</span><kbd>Ctrl S</kbd></div><i class="pv-menu-line"></i><div class="pv-menu-item pv-danger"><span>删除</span></div></div>`,
    弹窗: `<div class="pv-dialog" data-skin><h4>移除这张壁纸？</h4><p>它只会从本地壁纸库移除，电脑上的源文件会保留。</p><div class="pv-dialog-actions"><span class="pv-btn">取消</span><span class="pv-btn pv-btn-danger">移除</span></div></div>`,
    右侧面板: `<div class="pv-dock" data-skin><div class="pv-dock-tabs"><span class="pv-dock-tab pv-on">文件</span><span class="pv-dock-tab">终端</span></div><div class="pv-dock-body"><div class="pv-tree-row">${chevron}src</div><div class="pv-tree-row pv-indent">gallery.ts</div><div class="pv-tree-row pv-indent">theme.ts</div><div class="pv-tree-row pv-indent">sample.ts</div><div class="pv-tree-row">${chevron}test</div></div></div>`,
    底部面板: `<div class="pv-dock" data-skin><div class="pv-dock-tabs"><span class="pv-dock-tab pv-on">终端</span><span class="pv-dock-tab">问题</span><span class="pv-dock-tab">输出</span></div><div class="pv-dock-body pv-terminal"><div><b>$</b> npm run check</div><div class="pv-ok">${check}tsc --noEmit</div><div class="pv-ok">${check}eslint src test build.mjs</div><div><b>$</b> <i class="pv-caret"></i></div></div></div>`,
    全局按钮: `<div class="pv-btns"><span class="pv-btn pv-btn-primary" data-skin>保存样式</span><span class="pv-btn" data-skin>实景预览</span><span class="pv-btn pv-btn-ghost" data-skin>取消</span></div>`,
    全局字体: `<div class="pv-typo"><div class="pv-typo-title">探索未至之境</div><div class="pv-typo-body">与 DeepSeek 开始对话，让每一个想法都有回应。</div><div class="pv-typo-small">字体预览 · Aa Bb Cc · 0123456789</div></div>`
  };
  function customTemplate(label, selector) {
    return `<div class="pv-custom"><span class="pv-custom-tag">已从界面选中</span><div class="pv-custom-chip" data-skin>${quote(label)}</div><code>${quote(selector)}</code><small>当前页面未显示该组件，这里展示组件示例。</small></div>`;
  }
  function genericTemplate(label) {
    return `<div class="pv-custom"><span class="pv-custom-tag">组件示例</span><div class="pv-custom-chip" data-skin>${quote(label)}</div></div>`;
  }
  function fallbackMarkup(options) {
    if (options.isCustom) {
      const kind = options.fallbackKey ? templates[options.fallbackKey] : void 0;
      return kind ?? customTemplate(options.label, options.selector ?? "");
    }
    return templates[options.key] ?? genericTemplate(options.label);
  }
  function geometryOf(skin) {
    if (!skin) return "";
    return [
      skin.hasSurface ? "1" : "0",
      skin.hasType ? "1" : "0",
      skin.font,
      String(skin.size),
      String(skin.weight),
      skin.italic ? "1" : "0",
      String(skin.spacing),
      String(skin.border)
    ].join("|");
  }
  var ComponentPreview = class {
    constructor(view) {
      this.view = view;
      this.observer = new ResizeObserver(() => {
        this.fit();
      });
      this.observer.observe(view);
    }
    view;
    observer;
    iframe = null;
    liveDoc = null;
    liveTarget = null;
    liveAppearance = null;
    live = false;
    identity = "";
    geometry = "";
    crop = null;
    viewportWidth = 0;
    viewportHeight = 0;
    drafted = /* @__PURE__ */ new Map();
    dispose() {
      this.observer.disconnect();
      this.clearLive();
      this.view.replaceChildren();
    }
    update(options, draft = false) {
      const identity = [
        options.key,
        options.selector ?? "",
        String(options.index ?? ""),
        options.live ? "live" : "static"
      ].join("|");
      if (identity !== this.identity) {
        this.identity = identity;
        if (options.live && options.selector && this.buildLive(options)) {
          this.geometry = geometryOf(options.skin);
          return "live";
        }
        this.buildFallback(options);
        return "fallback";
      }
      if (this.live) {
        if (draft) this.applyDraft(options);
        else {
          this.clearDraft();
          if (this.liveAppearance) this.liveAppearance.textContent = options.appearance();
        }
        const geometry = geometryOf(options.skin);
        if (geometry !== this.geometry) {
          this.geometry = geometry;
          this.measure();
        }
        return "live";
      }
      this.buildFallback(options);
      return "fallback";
    }
    clearLive() {
      this.clearDraft();
      this.live = false;
      this.liveDoc = null;
      this.liveTarget = null;
      this.liveAppearance = null;
      this.iframe = null;
      this.crop = null;
    }
    clearDraft() {
      for (const [node, properties] of this.drafted) {
        for (const [name, previous] of properties) {
          if (previous.value) node.style.setProperty(name, previous.value, previous.priority);
          else node.style.removeProperty(name);
        }
      }
      this.drafted.clear();
    }
    applyProps(node, properties, apply2) {
      let saved = this.drafted.get(node);
      if (!saved) {
        saved = /* @__PURE__ */ new Map();
        this.drafted.set(node, saved);
      }
      for (const name of properties)
        if (!saved.has(name))
          saved.set(name, {
            value: node.style.getPropertyValue(name),
            priority: node.style.getPropertyPriority(name)
          });
      apply2(node.style);
    }
    applyDraft(options) {
      this.clearDraft();
      const skin = options.skin;
      const selector = options.selector;
      if (!skin || !selector || !this.liveDoc) return;
      let nodes;
      try {
        nodes = Array.from(this.liveDoc.querySelectorAll(selector));
      } catch {
        return;
      }
      if (!nodes.length) return;
      const typeFields = ["font", "ink", "size", "weight", "italic", "spacing", "hasType"];
      const typeOnly = options.key === "全局字体";
      const change = options.changed;
      const isType = typeOnly || change !== void 0 && typeFields.includes(change);
      if (isType) {
        const styleProps = [
          "color",
          "font-family",
          "font-size",
          "font-style",
          "font-weight",
          "letter-spacing"
        ];
        for (const node of nodes) {
          if (!(node instanceof HTMLElement)) continue;
          this.applyProps(node, styleProps, (style) => {
            typography(style, skin);
          });
          if (skin.hasType)
            for (const child of node.querySelectorAll("*:not(svg,path)"))
              this.applyProps(child, styleProps, (style) => {
                typography(style, skin);
              });
        }
      } else {
        const styleProps = [
          "background-color",
          "background-image",
          "backdrop-filter",
          "border",
          "border-radius",
          "box-shadow"
        ];
        for (const node of nodes)
          if (node instanceof HTMLElement)
            this.applyProps(node, styleProps, (style) => {
              surface(style, skin);
            });
      }
    }
    pickTarget(root, selector, index) {
      let matches;
      try {
        matches = Array.from(root.querySelectorAll(selector));
      } catch {
        return void 0;
      }
      const shown = (node) => {
        if (!node) return false;
        const rect = node.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
      };
      if (index !== void 0 && shown(matches[index])) return matches[index];
      return matches.find(shown);
    }
    sheetText(sheet) {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        return void 0;
      }
      const base = sheet.href ?? document.baseURI;
      const text2 = [];
      for (const rule of Array.from(rules)) {
        text2.push(
          rule.cssText.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (whole, _q, url) => {
            if (/^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(url)) return whole;
            try {
              return 'url("' + new URL(url, base).href + '")';
            } catch {
              return whole;
            }
          })
        );
      }
      return text2.join("\n");
    }
    isSkipped(node) {
      if (node.matches("script,style,link,noscript,template,iframe")) return true;
      if (node.id === "whale-gallery") return true;
      if (node.hasAttribute("data-windows-menu")) return true;
      return node instanceof HTMLSpanElement && node.style.cssText.includes("--dsw-specific-sidebar-fill");
    }
    cloneTree(original, map) {
      const copy2 = original.cloneNode(false);
      map.set(original, copy2);
      for (const child of Array.from(original.childNodes)) {
        if (child instanceof Element) {
          if (this.isSkipped(child)) continue;
          copy2.append(this.cloneTree(child, map));
        } else if (child.nodeType === Node.TEXT_NODE) {
          copy2.append(child.cloneNode(false));
        }
      }
      return copy2;
    }
    buildLive(options) {
      const selector = options.selector;
      if (!selector) return false;
      const hostTarget = this.pickTarget(document, selector, options.index);
      if (!hostTarget) return false;
      this.clearLive();
      this.view.replaceChildren();
      const iframe = document.createElement("iframe");
      iframe.className = "sample-live";
      iframe.title = "组件实时预览";
      iframe.tabIndex = -1;
      iframe.setAttribute("inert", "");
      iframe.setAttribute("aria-hidden", "true");
      this.view.append(iframe);
      this.iframe = iframe;
      const doc = iframe.contentDocument;
      if (!doc) {
        this.clearLive();
        return false;
      }
      doc.head.replaceChildren();
      doc.body.replaceChildren();
      for (const attr of Array.from(document.documentElement.attributes))
        doc.documentElement.setAttribute(attr.name, attr.value);
      const charset = doc.createElement("meta");
      charset.setAttribute("charset", "utf-8");
      const base = doc.createElement("base");
      base.href = document.baseURI;
      doc.head.append(charset, base);
      const pieces = [];
      for (const sheet of Array.from(document.styleSheets)) {
        const owner = sheet.ownerNode;
        const element = owner instanceof HTMLElement ? owner : void 0;
        if (element?.dataset.wg === "appearance") continue;
        const text2 = this.sheetText(sheet);
        if (text2 !== void 0) pieces.push({ kind: "style", text: text2 });
        else if (sheet.href) pieces.push({ kind: "link", href: sheet.href });
      }
      for (const sheet of Array.from(document.adoptedStyleSheets)) {
        const text2 = this.sheetText(sheet);
        if (text2 !== void 0) pieces.push({ kind: "style", text: text2 });
      }
      for (const piece of pieces) {
        if (piece.kind === "style") {
          const style = doc.createElement("style");
          style.textContent = piece.text;
          doc.head.append(style);
        } else {
          const link = doc.createElement("link");
          link.rel = "stylesheet";
          link.href = piece.href;
          link.addEventListener("load", () => {
            if (this.liveDoc === doc) this.measure();
          });
          doc.head.append(link);
        }
      }
      const frozen = doc.createElement("style");
      frozen.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;caret-color:transparent!important;}[data-wg-sample-target]{outline:var(--wg-sample-line,3px) solid #6acaff!important;outline-offset:var(--wg-sample-offset,4px)!important;}";
      doc.head.append(frozen);
      const appearance = doc.createElement("style");
      appearance.dataset.wg = "appearance";
      appearance.textContent = options.appearance();
      doc.head.append(appearance);
      this.liveAppearance = appearance;
      for (const attr of Array.from(document.body.attributes)) {
        if (attr.name === "style") continue;
        doc.body.setAttribute(attr.name, attr.value);
      }
      const bodyStyle = document.body.getAttribute("style");
      if (bodyStyle) doc.body.setAttribute("style", bodyStyle);
      const cloneMap = /* @__PURE__ */ new Map();
      for (const child of Array.from(document.body.children)) {
        if (this.isSkipped(child)) continue;
        const copy2 = this.cloneTree(child, cloneMap);
        doc.body.append(copy2);
      }
      const ghost = doc.createElement("div");
      ghost.id = "whale-gallery";
      ghost.hidden = true;
      doc.body.append(ghost);
      for (let cursor = hostTarget; cursor && cursor !== document.body; cursor = cursor.parentElement) {
        const copy2 = cloneMap.get(cursor);
        if (!copy2) continue;
        copy2.scrollTop = cursor.scrollTop;
        copy2.scrollLeft = cursor.scrollLeft;
      }
      const target = cloneMap.get(hostTarget);
      if (!target) {
        this.clearLive();
        this.view.replaceChildren();
        return false;
      }
      target.setAttribute("data-wg-sample-target", "");
      this.live = true;
      this.liveDoc = doc;
      this.liveTarget = target;
      this.viewportWidth = document.documentElement.clientWidth || window.innerWidth;
      this.viewportHeight = document.documentElement.clientHeight || window.innerHeight;
      iframe.style.width = String(this.viewportWidth) + "px";
      iframe.style.height = String(this.viewportHeight) + "px";
      this.measure();
      void doc.fonts.ready.then(() => {
        if (this.liveDoc === doc) this.measure();
      });
      return true;
    }
    measure() {
      const target = this.liveTarget;
      if (!target || !this.live) return;
      const rect = target.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      const vw = this.viewportWidth;
      const vh = this.viewportHeight;
      const width = Math.min(vw, Math.max(rect.width + 88, 560));
      const height = Math.min(vh, Math.max(rect.height + 72, 320));
      const x = Math.max(0, Math.min(vw - width, rect.left + rect.width / 2 - width / 2));
      const y = Math.max(0, Math.min(vh - height, rect.top + rect.height / 2 - height / 2));
      this.crop = { x, y, width, height, viewportWidth: vw, viewportHeight: vh };
      this.fit();
    }
    fit() {
      const iframe = this.iframe;
      const crop = this.crop;
      if (!iframe || !crop) return;
      const viewWidth = this.view.clientWidth;
      const viewHeight = this.view.clientHeight;
      if (!viewWidth || !viewHeight) return;
      const scale = Math.min(viewWidth / crop.width, viewHeight / crop.height, 1.5);
      const tx = (viewWidth - crop.width * scale) / 2 - crop.x * scale;
      const ty = (viewHeight - crop.height * scale) / 2 - crop.y * scale;
      iframe.style.width = String(crop.viewportWidth) + "px";
      iframe.style.height = String(crop.viewportHeight) + "px";
      iframe.style.transform = "translate(" + String(tx) + "px," + String(ty) + "px) scale(" + String(scale) + ")";
      if (this.liveDoc) {
        const root = this.liveDoc.documentElement.style;
        root.setProperty("--wg-sample-line", Math.max(1.5, 2.4 / scale).toFixed(2) + "px");
        root.setProperty("--wg-sample-offset", Math.max(2, 3 / scale).toFixed(2) + "px");
      }
    }
    buildFallback(options) {
      this.clearLive();
      const root = document.createElement("div");
      root.className = "sample-fallback";
      root.innerHTML = fallbackMarkup(options);
      this.view.replaceChildren(root);
      const skin = options.skin;
      if (!skin) return;
      if (options.key === "全局字体" || options.isCustom && options.fallbackKey === "全局字体") {
        typography(root.style, skin);
        if (skin.hasType)
          for (const node of root.querySelectorAll("*")) typography(node.style, skin);
        return;
      }
      for (const node of root.querySelectorAll("[data-skin]")) {
        surface(node.style, skin);
        if (options.key === "顶部操作栏") continue;
        typography(node.style, skin);
        if (skin.hasType)
          for (const child of node.querySelectorAll("*:not(svg,path)"))
            typography(child.style, skin);
      }
    }
  };

  // src/theme.ts
  var lights = { count: 32, speed: 50, kind: "星芒", color: "#fff8da" };
  var storage = "dsh-whale-theme:";
  function defaults2() {
    return { skins: {}, light: { ...lights }, labels: {} };
  }
  function readFields(base, raw) {
    const clean = { ...base };
    if (raw && typeof raw === "object") {
      for (const key3 of Object.keys(base)) {
        const v = Reflect.get(raw, key3);
        if (typeof v === typeof Reflect.get(base, key3)) Reflect.set(clean, key3, v);
      }
    }
    return clean;
  }
  function valid(key3) {
    return targets.has(key3) || key3.startsWith("@") && key3.length < 300 && /^@[\w.#> [\]=":()-]+$/.test(key3) && CSS.supports("selector(" + key3.slice(1) + ")");
  }
  function read(id) {
    try {
      const data = JSON.parse(localStorage.getItem(storage + id) ?? "null");
      if (!data || typeof data !== "object" || !("light" in data) || !("skins" in data) || !data.skins || typeof data.skins !== "object")
        return;
      const state = defaults2();
      state.light = readFields(lights, data.light);
      state.light.count = Math.min(100, Math.max(0, state.light.count));
      state.light.speed = Math.min(125, Math.max(5, state.light.speed));
      for (const [key3, values] of Object.entries(data.skins))
        if (valid(key3)) state.skins[key3] = readFields(glass, values);
      if ("labels" in data && data.labels && typeof data.labels === "object") {
        for (const [key3, value] of Object.entries(data.labels))
          if (valid(key3) && typeof value === "string" && value) state.labels[key3] = value.slice(0, 160);
      }
      return state;
    } catch {
      return;
    }
  }
  var Appearance = class {
    constructor(wall, signal) {
      this.wall = wall;
      this.stars.className = "wg-stars";
      this.style.dataset.wg = "appearance";
      document.head.append(this.style);
      signal.addEventListener(
        "abort",
        () => {
          this.style.remove();
          this.stars.remove();
        },
        { once: true }
      );
    }
    wall;
    style = document.createElement("style");
    stars = document.createElement("div");
    stamp = "";
    /** The generated rules as CSS text, used to mirror them inside the live preview. */
    text() {
      const sheet = this.style.sheet;
      if (!sheet) return "";
      return Array.from(sheet.cssRules).map((rule) => rule.cssText).join("\n");
    }
    remove(id) {
      try {
        localStorage.removeItem(storage + id);
      } catch {
      }
    }
    apply(id, isEnabled, draft) {
      const state = draft ?? read(id) ?? read("all") ?? defaults2();
      const stamp = isEnabled ? JSON.stringify(state) : "off";
      if (this.stamp === stamp) return;
      this.stamp = stamp;
      const previous = this.style.sheet;
      if (previous) while (previous.cssRules.length) previous.deleteRule(0);
      if (!isEnabled) {
        this.stars.remove();
        return;
      }
      const { count, color, speed, kind } = state.light;
      setStars(this.stars, count, color, speed, kind);
      if (count) this.wall.append(this.stars);
      else this.stars.remove();
      const sheet = this.style.sheet;
      if (!sheet) return;
      const prefix = "body:has(#whale-gallery):has(.whale-gallery-wall[data-current]) ";
      const ruleAt = (selector) => {
        const index = sheet.insertRule(selector + "{}", sheet.cssRules.length);
        const row = sheet.cssRules[index];
        if (!(row instanceof CSSStyleRule)) throw new Error("无效的组件");
        return row.style;
      };
      const rule = (selector) => ruleAt(prefix + ":is(" + selector + ")");
      const pairs = Object.entries(state.skins).sort(
        ([a], [b]) => Number(b.startsWith("全局")) - Number(a.startsWith("全局"))
      );
      for (const [key3, s] of pairs) {
        if (!valid(key3)) continue;
        if (key3 === "顶部操作栏") {
          surface(ruleAt(prefix + ":has(> .whale-gallery-wall[data-full][data-current])::before"), s);
          continue;
        }
        const sel = targets.get(key3) ?? key3.slice(1);
        const style = rule(sel);
        if (key3 !== "全局字体") surface(style, s);
        typography(style, s);
        if (s.hasType) typography(rule(":is(" + sel + ") :where(*:not(svg,path))"), s);
      }
    }
  };
  function selectorOf(element) {
    let node = element.closest("svg")?.parentElement ?? element;
    const path = [];
    while (node !== document.body && path.length < 6) {
      const slot = node.getAttribute("data-slot");
      const cls = Array.from(node.classList).find((c) => /^[_a-zA-Z][\w-]{1,90}$/.test(c));
      if (slot && /^[\w.-]+$/.test(slot)) {
        path.unshift('[data-slot="' + slot + '"]');
        break;
      }
      if (cls) {
        path.unshift(node.localName + "." + cls);
        break;
      }
      const parent = node.parentElement;
      if (!parent) break;
      path.unshift(node.localName + ":nth-child(" + String([...parent.children].indexOf(node) + 1) + ")");
      node = parent;
    }
    return "@" + path.join(" > ");
  }
  function distanceTo(node, ancestor) {
    let distance = 0;
    let cursor = node;
    while (cursor && cursor !== ancestor) {
      cursor = cursor.parentElement;
      distance++;
    }
    return cursor === ancestor ? distance : Number.POSITIVE_INFINITY;
  }
  function nearestTarget(node) {
    let best;
    for (const [name, selector] of targets) {
      if (name === "全局字体") continue;
      const matched = node.closest(selector);
      if (!matched) continue;
      const distance = distanceTo(node, matched);
      if (!best || distance < best.distance) best = { name, distance };
    }
    return best;
  }
  function tidyText(value, limit) {
    return (value ?? "").replace(/\s+/g, " ").trim().slice(0, limit);
  }
  function describeNode(node) {
    const el = node.closest("svg")?.parentElement ?? node;
    const named = nearestTarget(el);
    if (named && named.distance === 0) return named.name;
    const aria = tidyText(el.getAttribute("aria-label"), 44);
    if (aria) return aria;
    const title = tidyText(el.getAttribute("title"), 44);
    if (title) return title;
    const placeholder = tidyText(el.getAttribute("placeholder"), 44);
    if (placeholder) return placeholder;
    if (named && named.distance <= 3) return named.name;
    const slot = tidyText(el.getAttribute("data-slot"), 44);
    if (slot) return slot;
    const role = tidyText(el.getAttribute("role"), 44);
    if (role) return role;
    if (el.id) return "#" + el.id.slice(0, 40);
    const cls = Array.from(el.classList).find((c) => /^[_a-zA-Z][\w-]{1,60}$/.test(c));
    const base = (cls ? el.localName + "." + cls : el.localName).slice(0, 60);
    const text2 = tidyText(el.textContent, 24);
    return text2 ? base + " · " + text2 : base;
  }
  function pick(root, signal, finish) {
    const dialog = root.closest("dialog");
    if (!dialog) return;
    const overlay = document.createElement("div");
    overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;cursor:crosshair;touch-action:none";
    overlay.innerHTML = '<div style="position:absolute;border-radius:8px;border:2px solid #6acaff;background:#7acbff25;box-shadow:0 0 0 100vmax #04102350"></div><div style="position:absolute;top:10px;left:50%;translate:-50% 0;max-width:min(80vw,640px);text-align:center;background:#16253d;color:white;padding:10px 18px;font:14px sans-serif;border-radius:24px;pointer-events:none">单击选择界面组件 · Esc 取消</div>';
    const box = find(overlay, "div");
    const tip = find(overlay, "div + div");
    dialog.classList.add("picking");
    dialog.close();
    document.body.append(overlay);
    const hit = (e) => {
      overlay.style.pointerEvents = "none";
      const element = document.elementFromPoint(e.clientX, e.clientY);
      overlay.style.pointerEvents = "auto";
      return element;
    };
    overlay.onpointermove = (e) => {
      const node = hit(e);
      const rect = node?.getBoundingClientRect();
      if (node && rect) {
        const named = nearestTarget(node);
        const label = describeNode(node);
        tip.textContent = (named && named.distance <= 3 ? "单击选择内置组件「" : "单击选择界面组件「") + label + "」 · Esc 取消";
        box.style.borderColor = named && named.distance <= 3 ? "#6acaff" : "#ffd479";
        Object.assign(box.style, {
          left: String(rect.left) + "px",
          top: String(rect.top) + "px",
          width: String(rect.width) + "px",
          height: String(rect.height) + "px"
        });
      }
    };
    const done = (picked) => {
      overlay.remove();
      window.removeEventListener("keydown", cancel, true);
      signal.removeEventListener("abort", abort);
      dialog.classList.remove("picking");
      if (!signal.aborted) {
        dialog.showModal();
        finish(picked);
      }
    };
    const abort = () => {
      done(void 0);
    };
    const cancel = (e) => {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (e.key === "Escape") abort();
    };
    window.addEventListener("keydown", cancel, true);
    signal.addEventListener("abort", abort, { once: true });
    overlay.onclick = (e) => {
      e.stopPropagation();
      const node = hit(e);
      if (!node) {
        done(void 0);
        return;
      }
      const pickedKey = selectorOf(node);
      let index = 0;
      try {
        index = Array.from(document.querySelectorAll(pickedKey.slice(1))).indexOf(node);
      } catch {
        index = 0;
      }
      const named = nearestTarget(node);
      done({
        key: pickedKey,
        label: describeNode(node),
        index: Math.max(0, index),
        kind: named && named.distance <= 3 ? named.name : void 0
      });
    };
  }
  function defaultSkin(key3) {
    if (key3 === "顶部操作栏")
      return {
        ...glass,
        hasSurface: false,
        fill: "#0c1a2c",
        opacity: 55,
        blur: 16,
        radius: 0,
        shadow: 0,
        border: 0
      };
    return { ...glass, hasSurface: false };
  }
  function presetSkin(key3, skin) {
    return key3 === "顶部操作栏" ? { ...skin, radius: 0, shadow: 0, border: 0 } : skin;
  }
  function customize(work, appearance) {
    const { item, root, signal, notify } = work;
    let scope = read(item.id) ? item.id : "all";
    let state = read(scope) ?? defaults2();
    let key3 = "对话输入框";
    const ui = (selector) => find(root, selector);
    root.innerHTML = heading(
      "界面样式",
      '<button class="soft" id="try">实景预览</button><button class="primary" id="saveTheme">保存样式</button>'
    ) + `
 <div class="columns">
 <div class="desk">
 <div class="tools"><label>应用范围 <select id="binding"><option value="all">通用样式</option><option value="one">仅这张壁纸</option></select></label><span class="spacer"></span><button class="soft" id="unlink">恢复通用</button><button class="soft" id="pick">点选界面组件</button></div>
 <div class="sample"><img alt=""><div class="wg-stars"></div><div class="sample-card"><div class="sample-bar"><span class="sample-dot"></span><b id="sampleName"></b><small id="sampleHint"></small></div><div class="sample-view" role="group" aria-label="组件预览"></div></div></div>
 <div class="tools"><small>此处展示当前组件在页面中的实际内容与样式，点击「实景预览」查看整体效果。</small></div>
 <h3>动态光效</h3><div id="light"><div class="pair"><label class="field">粒子<select data-key="kind"><option>星芒</option><option>光斑</option><option>初雪</option><option>微尘</option></select></label>${field("color", "光色")}</div>${range("count", "数量", 0, 100)}${range("speed", "速度", 5, 125, "%")}</div>
 </div>
 <div class="inspector"><label class="field">组件<select id="target"></select></label><div id="picked" class="picked" hidden></div>
 <div class="tools"><button class="soft" id="glass">玻璃卡片</button><button class="soft" id="night">深色</button><button class="soft" id="plain">清透</button><button class="soft" id="clear">还原</button></div>
 <div class="properties"></div><button id="clearAll" class="soft">重置整套样式</button></div></div>`;
    const target = find(root, "#target", HTMLSelectElement);
    const binding = find(root, "#binding", HTMLSelectElement);
    binding.value = scope === "all" ? "all" : "one";
    const sample = ui(".sample");
    const media2 = new Preview();
    find(sample, "img").remove();
    void media2.show(sample, item, work.db);
    const preview = new ComponentPreview(ui(".sample-view"));
    const pickedMeta = /* @__PURE__ */ new Map();
    let paintFrame = 0;
    let idleTimer = 0;
    let changedField;
    const cancelScheduled = () => {
      if (paintFrame) {
        cancelAnimationFrame(paintFrame);
        paintFrame = 0;
      }
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = 0;
      }
    };
    signal.addEventListener(
      "abort",
      () => {
        cancelScheduled();
        media2.clear();
        preview.dispose();
      },
      { once: true }
    );
    const sampleOptions = (changed) => {
      const custom = key3.startsWith("@");
      const meta = pickedMeta.get(key3);
      const selector = targets.get(key3) ?? (custom ? key3.slice(1) : void 0);
      return {
        key: key3,
        label: custom ? state.labels[key3] ?? "自定义组件" : key3,
        selector,
        index: meta?.index,
        isCustom: custom,
        fallbackKey: custom ? meta?.kind : key3,
        skin: state.skins[key3],
        appearance: () => appearance.text(),
        live: key3 !== "全局字体" && key3 !== "聊天背景" && selector !== void 0,
        changed
      };
    };
    const paintNow = () => {
      cancelScheduled();
      changedField = void 0;
      appearance.apply(item.id, true, state);
      const l = state.light;
      setStars(ui(".wg-stars"), l.count, l.color, l.speed, l.kind);
      const name = key3.startsWith("@") ? "点选 · " + (state.labels[key3] ?? "自定义组件") : key3;
      sample.setAttribute("aria-label", "组件预览：" + name);
      const mode = preview.update(sampleOptions());
      ui("#sampleHint").textContent = mode === "live" ? "当前页面实景" : "组件示例";
    };
    const scheduleDraft = (field2) => {
      changedField = field2;
      if (paintFrame) return;
      paintFrame = requestAnimationFrame(() => {
        paintFrame = 0;
        if (signal.aborted) return;
        const fieldName = changedField;
        changedField = void 0;
        preview.update(sampleOptions(fieldName), true);
      });
    };
    const scheduleFull = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => {
        idleTimer = 0;
        if (!signal.aborted) paintNow();
      }, 220);
    };
    const flushPending = () => {
      if (idleTimer || paintFrame || changedField !== void 0) paintNow();
    };
    const display = () => {
      cancelScheduled();
      changedField = void 0;
      target.replaceChildren();
      for (const name of /* @__PURE__ */ new Set([
        ...targets.keys(),
        ...Object.keys(state.labels),
        ...Object.keys(state.skins),
        key3
      ])) {
        const custom = name.startsWith("@");
        const label = custom ? state.labels[name] ?? name.slice(1) : name;
        const shown = label.length > 44 ? label.slice(0, 43) + "…" : label;
        target.add(new Option((state.skins[name] ? "●  " : "") + (custom ? "点选 · " + shown : shown), name));
      }
      target.value = key3;
      const customLabel = key3.startsWith("@") ? state.labels[key3] ?? "自定义组件" : "";
      const sampleName = ui("#sampleName");
      sampleName.textContent = key3.startsWith("@") ? "点选 · " + customLabel : key3;
      sampleName.title = customLabel;
      const info = ui("#picked");
      if (key3.startsWith("@")) {
        const dot = document.createElement("span");
        dot.className = "picked-dot";
        const text2 = document.createElement("div");
        const title = document.createElement("b");
        title.textContent = "已从界面选中";
        const name = document.createElement("span");
        name.className = "picked-name";
        name.textContent = customLabel;
        const selector = document.createElement("code");
        selector.textContent = key3.slice(1);
        selector.title = key3.slice(1);
        text2.append(title, name, selector);
        info.replaceChildren(dot, text2);
        info.hidden = false;
      } else {
        info.hidden = true;
        info.replaceChildren();
      }
      const skin = state.skins[key3] ?? defaultSkin(key3);
      const panel = ui(".properties");
      panel.innerHTML = (key3 === "全局字体" ? "" : `<h3>卡片材质</h3><div class="pair">${field("hasSurface", "启用", "checkbox")}${field("fill", "底色")}</div>
 <div class="pair">${field("hasGradient", "渐变底色", "checkbox")}${field("fill2", "渐变终色")}</div>${range("gradientAngle", "渐变角度", 0, 360, "°")}
 ${range("opacity", "不透明度", 0, 100, "%")}${range("blur", "毛玻璃", 0, 48, "px")}${range("radius", "圆角", 0, 56, "px")}${range("shadow", "阴影", 0, 60, "%")}${field("edge", "描边颜色")}${range("border", "线宽", 0, 8, "px")}${range("line", "描边强度", 0, 100, "%")}`) + (key3 === "顶部操作栏" ? "" : `<h3>字体排版</h3>${field("hasType", "启用自定义文字", "checkbox")}${fontControls}${range("size", "字号", 10, 48, "px")}`);
      bindFields(panel, skin, (name) => {
        const flag = ["font", "weight", "ink", "size", "spacing", "italic"].includes(name) ? "hasType" : ["fill2", "gradientAngle"].includes(name) ? "hasGradient" : "hasSurface";
        if (!name.startsWith("has")) {
          if (flag === "hasGradient") {
            skin.hasSurface = true;
            find(panel, "[data-key=hasSurface]", HTMLInputElement).checked = true;
          }
          skin[flag] = true;
          find(panel, "[data-key=" + flag + "]", HTMLInputElement).checked = true;
        }
        if (!state.skins[key3] && target.selectedOptions[0])
          target.selectedOptions[0].text = "●  " + target.selectedOptions[0].text;
        state.skins[key3] = skin;
        if (name === "hasSurface" || name === "hasType" || name === "hasGradient") paintNow();
        else {
          scheduleDraft(name);
          scheduleFull();
        }
      });
      const light = ui("#light");
      bindFields(light, state.light, () => {
        const l = state.light;
        setStars(ui(".wg-stars"), l.count, l.color, l.speed, l.kind);
        scheduleFull();
      });
      paintNow();
    };
    target.onchange = () => {
      key3 = target.value;
      display();
    };
    binding.onchange = () => {
      scope = binding.value === "all" ? "all" : item.id;
      ui("#unlink").hidden = scope === "all";
    };
    ui("#unlink").hidden = scope === "all";
    ui("#unlink").onclick = () => {
      appearance.remove(item.id);
      work.back();
      notify("已恢复通用样式");
    };
    ui("#pick").onclick = () => {
      pick(root, signal, (picked) => {
        if (!picked) return;
        if (!valid(picked.key)) {
          notify("请改选组件内部的元素", "error");
          return;
        }
        key3 = picked.key;
        if (key3.startsWith("@")) {
          state.labels[key3] = picked.label;
          pickedMeta.set(key3, { index: picked.index, kind: picked.kind });
        }
        display();
        notify("已选中界面组件：" + picked.label);
      });
    };
    ui("#try").onclick = () => {
      root.closest("dialog")?.classList.add("peeking");
    };
    ui("#glass").onclick = () => {
      state.skins[key3] = presetSkin(key3, { ...glass });
      display();
      notify("已应用「玻璃卡片」预设");
    };
    ui("#night").onclick = () => {
      state.skins[key3] = presetSkin(key3, {
        ...glass,
        fill: "#101928",
        ink: "#ffffff",
        hasType: true,
        opacity: 66
      });
      display();
      notify("已应用「深色」预设");
    };
    ui("#plain").onclick = () => {
      state.skins[key3] = presetSkin(key3, { ...glass, opacity: 12, blur: 5, shadow: 0 });
      display();
      notify("已应用「清透」预设");
    };
    ui("#clear").onclick = () => {
      const label = key3.startsWith("@") ? state.labels[key3] ?? "自定义组件" : key3;
      Reflect.deleteProperty(state.skins, key3);
      key3 = targets.has(key3) ? key3 : "对话输入框";
      display();
      notify("已还原「" + label + "」样式");
    };
    ui("#clearAll").onclick = () => {
      state = defaults2();
      display();
      notify("已重置整套样式");
    };
    ui("#saveTheme").onclick = () => {
      try {
        flushPending();
        localStorage.setItem(storage + scope, JSON.stringify(state));
        if (scope === "all") appearance.remove(item.id);
        work.back();
        notify(scope === "all" ? "已保存通用样式" : "已绑定到「" + item.name + "」");
      } catch {
        notify("存储不足，样式未保存", "error");
      }
    };
    display();
  }

  // src/presets.ts
  function property(o, k) {
    if (!o || typeof o !== "object") return;
    return Reflect.get(o, k);
  }
  function text(o, k) {
    const value = property(o, k);
    return typeof value === "string" ? value : "";
  }
  async function get(path, signal) {
    const res = await fetch(new URL("wallpaper-engine/glass-presets" + path, document.baseURI), {
      signal: AbortSignal.any([signal, AbortSignal.timeout(4500)]),
      redirect: "error"
    });
    if (res.ok) return await res.json();
    return null;
  }
  async function remotePresets(signal) {
    const value = property(await get("", signal), "presets");
    if (!Array.isArray(value)) return [];
    return value.filter((row) => !property(row, "broken")).map((row) => ({ id: text(row, "id"), name: text(row, "name") })).filter((p) => p.name && /^[\w-]{1,130}$/.test(p.id));
  }
  var hex = /^#[a-f\d]{6}$/i;
  async function loadPreset(id, signal) {
    if (!id || !/^[\w-]{1,130}$/.test(id)) return null;
    const body = await get("/" + id, signal);
    return property(body, "values");
  }
  async function average(item) {
    const img = new Image();
    img.src = item.thumbnail;
    await img.decode();
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return "#94cdf4";
    ctx.drawImage(img, 0, 0, 1, 1);
    return "#" + [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)].map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  async function styleFor(item, scheme, values, choice) {
    const accent = hex.test(scheme) && scheme !== "#000000" ? scheme : await average(item);
    const palette = property(values, "glassColor");
    const color = typeof palette === "string" ? palette : text(palette, text(values, "glassScheme") === "dark" ? "dark" : "light");
    const channels = (accent.match(/[\da-f]{2}/gi) ?? []).map((v) => parseInt(v, 16));
    const luma = (channels[0] ?? 0) * 0.2126 + (channels[1] ?? 0) * 0.7152 + (channels[2] ?? 0) * 0.0722;
    const isDark = choice === "dark" || !!values && text(values, "glassScheme") === "dark" || choice === "auto" && !values && luma < 95;
    const weight = isDark ? 0.22 : 0.27;
    const fill = hex.test(color) ? color : "#" + (accent.match(/[\da-f]{2}/gi) ?? []).map(
      (v) => Math.round(parseInt(v, 16) * weight + (isDark ? 16 : 248) * (1 - weight)).toString(16).padStart(2, "0")
    ).join("");
    const value = (name, base, max) => {
      const raw = property(values, name);
      const n = typeof raw === "string" && /^\d+$/.test(raw) ? Number(raw) : raw;
      return typeof n === "number" ? Math.min(max, Math.max(0, Math.round(n))) : base;
    };
    const surface2 = {
      ...glass,
      fill,
      opacity: 100 - value("glassAlpha", isDark ? 22 : 38, 100),
      blur: value("blur", 18, 48),
      hasType: true,
      ink: isDark ? "#f5faff" : "#162238",
      size: 14,
      edge: accent,
      line: 25
    };
    const sidebar = {
      ...surface2,
      radius: value("leftSidebarCornerRadius", 0, 56),
      border: 0,
      shadow: 0,
      opacity: 100 - value("leftSidebarTransparency", 100 - surface2.opacity, 100),
      blur: value("leftSidebarBlur", surface2.blur, 48)
    };
    const bubbleColor = text(values, "assistantBubbleColor");
    const reply = {
      ...surface2,
      opacity: value("assistantBubbleOpacity", 55, 100),
      radius: value("assistantBubbleRadius", 14, 56),
      blur: value("assistantBubbleBlur", 10, 48),
      fill: property(values, "assistantBubbleCustomColor") && hex.test(bubbleColor) ? bubbleColor : surface2.fill
    };
    const skins = {
      ...property(values, "composerNative") === true ? {} : { 对话输入框: surface2 },
      ...property(values, "leftSidebarGlass") === false ? {} : { 左侧边栏: sidebar },
      用户气泡: { ...surface2, radius: 16 },
      ...property(values, "assistantBubbleEnabled") ? { 助手回复: reply } : {}
    };
    return JSON.stringify({ skins, light: { ...lights, color: "#d9efff", count: item.isVideo ? 0 : 24 } });
  }
  function applyStyle(item, preset) {
    localStorage.setItem(storage + item.id, preset);
  }

  // src/collection.ts
  function stringProp(obj, key3) {
    if (!obj || typeof obj !== "object") return "";
    const v = Reflect.get(obj, key3);
    return typeof v === "string" ? v : typeof v === "number" ? String(v) : "";
  }
  var video = /\.(mp4|webm)$/i;
  async function fromFolder(files, urls) {
    const index = new Map(files.map((f) => [f.webkitRelativePath.toLowerCase(), f]));
    const directories = /* @__PURE__ */ new Set();
    const rows = [];
    function add(file, name, isCover = false, preview) {
      const pic = preview && !video.test(preview.name) && supported.test(preview.name) ? preview : video.test(file.name) ? null : file;
      const url = pic ? URL.createObjectURL(pic) : "";
      if (url) urls.push(url);
      rows.push({
        key: ["folder", file.webkitRelativePath, file.size, file.lastModified].join("|"),
        title: name,
        kind: isCover ? "工程封面" : video.test(file.name) ? "视频" : "图片",
        thumb: url,
        load: () => Promise.resolve(file)
      });
    }
    for (const [path, manifest] of index) {
      if (!path.endsWith("/project.json") || manifest.size > 2 * 1024 * 1024) continue;
      const base = path.slice(0, -12);
      try {
        const data = JSON.parse((await manifest.text()).replace(/^\uFEFF/, ""));
        const entry = (key3) => index.get(base + stringProp(data, key3).replaceAll("\\", "/").replace(/^\.\//, "").toLowerCase());
        const media2 = entry("file");
        const preview = entry("preview") ?? index.get(base + "preview.jpg") ?? index.get(base + "preview.gif");
        const name = stringProp(data, "title") || base.split("/").at(-2) || "壁纸";
        if (media2 && supported.test(media2.name)) add(media2, name, false, preview);
        else if (preview && supported.test(preview.name)) add(preview, name, true);
        else continue;
        directories.add(base);
      } catch {
      }
    }
    for (const [path, file] of index) {
      if (!supported.test(path)) continue;
      let dir = path.slice(0, path.lastIndexOf("/") + 1);
      while (dir && !directories.has(dir)) dir = dir.slice(0, dir.lastIndexOf("/", dir.length - 2) + 1);
      if (!dir) add(file, file.name.replace(supported, ""));
    }
    return rows;
  }
  function urlOf(path) {
    if (!/^\/wallpaper-engine\/(?:media|scene-video|scene-frame|preview|live-frame|video-preview)\/[\w-]+(?:\?v=[\w.-]+)?$/.test(
      path
    ))
      return "";
    return new URL(path.slice(1), document.baseURI).href;
  }
  async function fromEngine(signal) {
    const inventory = await fetch(new URL("wallpaper-engine/inventory", document.baseURI), {
      signal: AbortSignal.any([signal, AbortSignal.timeout(3e4)]),
      redirect: "error",
      cache: "no-store"
    });
    if (!inventory.ok) throw new Error();
    const data = await inventory.json();
    if (!data || typeof data !== "object" || !("wallpapers" in data) || !Array.isArray(data.wallpapers))
      throw new Error();
    const candidates = [];
    for (const row of data.wallpapers) {
      const get2 = (key3) => stringProp(row, key3);
      const title = get2("title") || "未命名壁纸";
      const media2 = ["image", "video"].includes(get2("type")) ? urlOf(get2("media")) : urlOf(get2("sceneVideo"));
      const thumb = urlOf(get2("preview")) || urlOf(get2("frameUrl")) || urlOf(get2("liveFrame"));
      const url = media2 || thumb;
      if (!url) continue;
      const isVideo = !!media2 && ["scene", "video"].includes(get2("type"));
      const ext = isVideo && get2("type") === "scene" ? "mp4" : get2("mediaExt");
      const kind = media2 ? isVideo ? "视频" : Number(stringProp(row, "slideCount")) > 1 ? "图集首图" : "图片" : "工程封面";
      candidates.push({
        key: "engine:" + (get2("id") || url) + ":" + kind,
        kind,
        title,
        scheme: get2("schemeColor"),
        thumb: thumb || (!isVideo ? media2 : ""),
        load: async () => {
          const res = await fetch(url, {
            signal: AbortSignal.any([signal, AbortSignal.timeout(12e4)]),
            redirect: "error"
          });
          if (!res.ok || res.status === 204) throw new Error("素材不可用");
          if (Number(res.headers.get("content-length")) > maxBytes) {
            await res.body?.cancel();
            throw new Error("文件超过 200 MB");
          }
          const blob = await res.blob();
          const suffix = media2 && supported.test("." + ext) ? ext : blob.type.split("/")[1]?.split(";")[0] ?? "jpg";
          return new File([blob], title + "." + suffix, { type: blob.type });
        }
      });
    }
    return candidates;
  }
  async function steam(signal) {
    const res = await fetch(new URL("whale-gallery/inventory", document.baseURI), {
      signal,
      cache: "no-store"
    });
    const data = await res.json();
    if (!data || typeof data !== "object" || !("wallpapers" in data) || !Array.isArray(data.wallpapers))
      return [];
    const list = [];
    for (const row of data.wallpapers) {
      const get2 = (k) => stringProp(row, k);
      const id = get2("id");
      if (!linkedURL(id)) continue;
      list.push({
        key: "steam:" + id,
        title: get2("title"),
        kind: get2("kind"),
        linked: id,
        category: get2("category"),
        scheme: get2("scheme"),
        thumb: new URL("whale-gallery/preview/" + id, document.baseURI).href
      });
    }
    return list;
  }
  function collect(work, isSync = false) {
    const { root, signal, db, items, notify } = work;
    root.innerHTML = heading(
      isSync ? "Wallpaper 壁纸同步" : "收录壁纸",
      '<button class="primary" id="addChecked" disabled>收录所选</button>'
    ) + `<div class="sources">
 <input type="file" id="directory" webkitdirectory multiple hidden>
 <button id="folder">${icon("box")}<span>选择本地文件夹<small>下载目录、壁纸包解压目录、创意工坊项目</small></span></button>
 <button id="engine">${icon("shuffle")}<span>读取 Wallpaper Engine<small>从本机已启用的 dsh-wallpaper-engine 中选取</small></span></button></div>
 <div class="tools presets"><label>样式预设 <select id="preset"><option value="auto">自动匹配 · 同名预设或项目配色</option><option value="dark">深色玻璃</option><option value="light">浅色玻璃</option><option value="none">沿用通用样式</option></select></label><small>导入后可在「界面样式」中单独调整</small></div>
 <div class="tools"><input id="search" type="search" placeholder="搜索名称或类型"><button class="soft" id="checkAll">全选匹配项</button><span class="spacer"></span><span id="summary"></span></div>
 <div class="results"><p>选择一个来源以查看壁纸。仅在确认收录后保存副本。</p></div>
 <p class="hint">支持图片、MP4 和 WebM，每个文件最大 200 MB。Scene 优先使用内嵌视频，其余 Scene 和网页工程仅收录可用封面。收录后可关闭原插件的背景显示，避免重叠。</p>`;
    const directory = find(root, "#directory", HTMLInputElement);
    const search = find(root, "#search", HTMLInputElement);
    const add = find(root, "#addChecked", HTMLButtonElement);
    const results = find(root, ".results");
    const summary = find(root, "#summary");
    const preset = find(root, "#preset", HTMLSelectElement);
    if (isSync) {
      find(root, ".sources").hidden = true;
      find(root, ".hint").textContent = "本机 Steam 壁纸按原位置播放，请保留原文件。Scene 和网页项目如无可用视频，将使用标明的动态或静态封面。其他来源请从「收录壁纸」添加。";
      add.textContent = "导入所选";
      results.classList.add("steam");
    }
    const urls = [];
    let entries = [];
    const byName = /* @__PURE__ */ new Map();
    const normalized = (name) => name.trim().normalize("NFKC").toLowerCase();
    const known = new Set(items.map((i) => i.collectionKey));
    const chosen = /* @__PURE__ */ new Set();
    const matches = () => entries.filter(
      (e) => (e.title + " " + e.kind + " " + (e.category ?? "")).toLowerCase().includes(search.value.trim().toLowerCase())
    );
    function count() {
      summary.textContent = `共 ${String(entries.length)} 项 · 已选 ${String(chosen.size)} 项`;
      add.disabled = !chosen.size;
    }
    function render() {
      const list = matches();
      results.replaceChildren();
      const matching = list.filter((e) => !known.has(e.key));
      find(root, "#checkAll").textContent = matching.length && matching.every((e) => chosen.has(e)) ? "取消全选" : "全选匹配项";
      for (const e of list) {
        const row = document.createElement("label");
        row.innerHTML = '<input type="checkbox"><span></span><small></small>';
        const input = find(row, "input", HTMLInputElement);
        input.disabled = known.has(e.key);
        input.checked = chosen.has(e);
        input.onchange = () => {
          if (input.checked) chosen.add(e);
          else chosen.delete(e);
          count();
          find(root, "#checkAll").textContent = matching.every((e2) => chosen.has(e2)) ? "取消全选" : "全选匹配项";
        };
        if (e.thumb) {
          const img = new Image();
          img.loading = "lazy";
          img.alt = "";
          img.src = e.thumb;
          img.onerror = () => {
            img.remove();
          };
          input.after(img);
        }
        if (e.linked && e.kind.includes("视频")) {
          const v = document.createElement("video");
          v.loop = true;
          v.muted = true;
          v.playsInline = true;
          row.onpointerenter = () => {
            v.src = linkedURL(e.linked);
            input.after(v);
            void v.play().catch(() => void 0);
          };
          row.onpointerleave = () => {
            v.pause();
            v.removeAttribute("src");
            v.load();
            v.remove();
          };
        }
        find(row, "span").textContent = e.title;
        const note = find(row, "small");
        note.textContent = input.disabled ? "已收录" : (e.category ? e.category + " · " : "") + e.kind;
        const auto = preset.value === "auto" ? byName.get(normalized(e.title)) : void 0;
        if (auto && !input.disabled) note.textContent += " · " + auto.name;
        note.title = note.textContent;
        row.title = e.title;
        if (e.scheme && /^#[\da-f]{6}$/i.test(e.scheme)) {
          const swatch = document.createElement("i");
          swatch.style.backgroundColor = e.scheme;
          swatch.title = "项目配色 " + e.scheme;
          note.prepend(swatch);
        }
        results.append(row);
      }
      if (!list.length)
        results.textContent = isSync && !entries.length ? "没有识别到本地 Steam 项目，可返回后使用「收录壁纸」选择目录或读取已启用的壁纸引擎。" : "没有找到匹配的壁纸";
      count();
    }
    function busy(value) {
      for (const el of root.querySelectorAll(
        ".sources button,#checkAll,#search,#addChecked,#back,#preset"
      ))
        el.disabled = value;
      results.inert = value;
    }
    async function load(files) {
      busy(true);
      chosen.clear();
      search.value = "";
      results.textContent = "正在读取壁纸清单…";
      try {
        preset.options.length = 4;
        byName.clear();
        if (!files) {
          const [rows, presets2] = await Promise.all([
            isSync ? steam(signal) : fromEngine(signal),
            remotePresets(signal).catch(() => [])
          ]);
          entries = rows;
          for (const p of presets2) {
            byName.set(normalized(p.name), p);
            preset.add(new Option("壁纸引擎 · " + p.name, "we-" + p.id));
          }
        } else entries = await fromFolder(files, urls);
        render();
      } catch {
        entries = [];
        results.textContent = isSync ? "未能读取本机 Steam 目录。请检查 Steam 安装位置或使用「收录壁纸」。" : files ? "无法读取文件夹" : "未能连接壁纸引擎。请检查 dsh-wallpaper-engine 是否已启用，也可以直接选择下载目录。";
      } finally {
        busy(false);
        count();
      }
    }
    async function save() {
      busy(true);
      const added = [];
      let failure = "";
      const choice = preset.value;
      const values = choice.startsWith("we-") ? await loadPreset(choice.slice(3), signal).catch(() => null) : null;
      if (choice.startsWith("we-") && !values) {
        busy(false);
        count();
        notify("该预设暂时不可用，请切换其他预设", "error");
        return;
      }
      let stylesFailed = 0;
      for (const entry of chosen) {
        if (signal.aborted) return;
        summary.textContent = "正在收录 " + entry.title;
        try {
          const file = await entry.load?.();
          const item = file ? await inspect(file, signal) : await inspectUrl(linkedURL(entry.linked), entry.kind.includes("视频"), entry.title, signal);
          if (entry.linked) item.linked = entry.linked;
          item.name = entry.title;
          item.collectionKey = entry.key;
          item.origin = (entry.category ?? (entry.key.startsWith("engine:") ? "壁纸引擎" : "文件夹")) + " · " + entry.kind;
          signal.throwIfAborted();
          const auto = choice === "auto" ? byName.get(normalized(entry.title)) : void 0;
          const matched = auto ? await loadPreset(auto.id, signal).catch(() => null) : null;
          signal.throwIfAborted();
          const style = choice !== "none" ? await styleFor(item, entry.scheme ?? "", matched ?? values, choice) : "";
          if (style)
            item.preset = matched && auto ? "壁纸引擎 · " + auto.name : choice === "auto" ? "自动配色" : preset.selectedOptions[0]?.text ?? "自动匹配";
          await updateLibrary(db, item, file, void 0, !!entry.linked);
          if (style)
            try {
              applyStyle(item, style);
            } catch {
              stylesFailed++;
            }
          added.push(item);
        } catch (e) {
          failure = e instanceof Error ? e.message : "读取失败";
        }
      }
      busy(false);
      count();
      if (signal.aborted) return;
      if (added.length) await work.accept(added);
      notify(
        "已收录 " + String(added.length) + " 项" + (stylesFailed ? "，部分样式保存失败" : "") + (failure ? "，跳过 " + String(chosen.size - added.length) + " 项。" + failure : ""),
        added.length ? failure || stylesFailed ? "info" : "success" : "error"
      );
    }
    find(root, "#folder").onclick = () => {
      directory.click();
    };
    directory.onchange = () => {
      if (directory.files?.length) void load([...directory.files]);
      directory.value = "";
    };
    find(root, "#engine").onclick = () => {
      void load();
    };
    find(root, "#checkAll").onclick = () => {
      const list = matches().filter((e) => !known.has(e.key));
      const shouldClear = list.every((e) => chosen.has(e));
      for (const e of list) {
        if (shouldClear) chosen.delete(e);
        else chosen.add(e);
      }
      render();
    };
    if (isSync) void load();
    preset.onchange = render;
    search.oninput = render;
    add.onclick = () => {
      void save();
    };
    signal.addEventListener(
      "abort",
      () => {
        urls.forEach((url) => {
          URL.revokeObjectURL(url);
        });
      },
      { once: true }
    );
  }

  // src/lab.css
  var lab_default = "[hidden],\n.lab,\n.designing .panel,\n.designing .peek .round {\n  display: none !important;\n}\n.designing:not(.peeking) .lab {\n  display: flex !important;\n  flex-direction: column;\n  width: min(1160px, 96vw);\n  height: min(840px, 94dvh);\n  padding: 0 22px 20px;\n  overflow: hidden;\n  border-radius: 28px;\n  border: 1px solid var(--wg-line-strong);\n  background:\n    radial-gradient(95% 55% at 0% 0%, rgba(56, 120, 189, 0.17), transparent 58%),\n    linear-gradient(180deg, rgba(9, 19, 36, 0.97), rgba(6, 13, 26, 0.98));\n  box-shadow:\n    inset 0 1px 0 rgba(255, 255, 255, 0.12),\n    0 32px 108px rgba(2, 8, 21, 0.72);\n  backdrop-filter: blur(26px);\n}\n.lab header {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  height: 68px;\n  margin-bottom: 16px;\n  border-bottom: 1px solid var(--wg-line);\n}\n.lab .logo.brand {\n  width: 64px;\n  height: 38px;\n  border-radius: 10px;\n}\n.lab h1 {\n  margin-left: 4px;\n  font-size: 18px;\n  font-weight: 650;\n  letter-spacing: 0.04em;\n  color: #f4f9ff;\n  white-space: nowrap;\n}\n.lab h3 {\n  margin: 13px 0 9px;\n  font-size: 13.5px;\n  font-weight: 600;\n  line-height: 1.4;\n  color: #eaf5ff;\n}\n.lab .tools h3 {\n  margin: 4px 0;\n}\n.lab button:disabled {\n  cursor: default;\n  opacity: 0.42;\n}\n.lab small {\n  font-size: 12px;\n  line-height: 1.6;\n  color: var(--wg-muted);\n}\n.lab,\n.inspector,\n.desk,\n.results,\n#layers {\n  scrollbar-color: rgba(130, 154, 197, 0.45) transparent;\n  scrollbar-width: thin;\n  overscroll-behavior: contain;\n}\n.tools,\n.field,\n.slider,\n.pair,\n.sources,\n.results label,\n#layers > div {\n  display: flex;\n  align-items: center;\n  gap: 9px;\n  min-width: 0;\n}\n.tools {\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px;\n  margin: 0 0 10px;\n}\n.lab .tools > button {\n  height: 32px;\n  padding: 0 10px;\n  font-size: 12.5px;\n}\n.columns {\n  display: grid;\n  grid-template-columns: minmax(0, 1fr) 332px;\n  gap: 20px;\n  flex: 1;\n  min-height: 0;\n}\n.inspector,\n.desk {\n  min-width: 0;\n  overflow: auto;\n}\n.inspector {\n  padding: 16px;\n  border-radius: 16px;\n  background: rgba(255, 255, 255, 0.042);\n  border: 1px solid var(--wg-line);\n}\n.picked {\n  display: flex;\n  align-items: flex-start;\n  gap: 9px;\n  margin: 2px 0 10px;\n  padding: 9px 10px;\n  border-radius: 11px;\n  border: 1px solid rgba(155, 217, 255, 0.22);\n  background: rgba(155, 217, 255, 0.08);\n  color: #d9e9fb;\n  font-size: 12px;\n  line-height: 1.5;\n}\n.picked-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  margin-top: 5px;\n  border-radius: 50%;\n  background: var(--wg-accent);\n  box-shadow: 0 0 9px rgba(155, 217, 255, 0.65);\n}\n.picked > div {\n  min-width: 0;\n}\n.picked b {\n  display: block;\n  font-size: 11px;\n  font-weight: 500;\n  color: var(--wg-muted);\n}\n.picked-name {\n  display: block;\n  margin-top: 1px;\n  font-size: 12.5px;\n  font-weight: 600;\n  color: #f3f9ff;\n  overflow-wrap: anywhere;\n}\n.picked code {\n  display: block;\n  margin-top: 3px;\n  max-height: 48px;\n  overflow: hidden;\n  color: #8fa9c7;\n  font:\n    11px/1.45 Consolas,\n    'Courier New',\n    monospace;\n  overflow-wrap: anywhere;\n}\n.desk {\n  display: flex;\n  flex-direction: column;\n  padding: 2px;\n}\n.board,\n.sample {\n  position: relative;\n  isolation: isolate;\n  display: grid;\n  place-items: center;\n  flex: 1;\n  min-height: 200px;\n  margin: 4px 0 12px;\n  overflow: hidden;\n  border-radius: 16px;\n  border: 1px solid var(--wg-line);\n  background: #070f1e;\n}\n.board canvas {\n  position: absolute;\n  max-width: 100%;\n  max-height: 100%;\n  touch-action: none;\n  cursor: move;\n}\n#title {\n  max-width: 40%;\n}\n.sample img {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  z-index: -1;\n}\n.sample-card {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n  width: 84%;\n  height: 82%;\n  max-width: 760px;\n  border-radius: 16px;\n  z-index: 2;\n  overflow: hidden;\n  background: #0c131f;\n  box-shadow:\n    0 18px 48px rgba(1, 7, 18, 0.55),\n    inset 0 0 0 1px rgba(255, 255, 255, 0.13);\n}\n.sample-bar {\n  flex: none;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-height: 36px;\n  padding: 0 12px;\n  border-bottom: 1px solid var(--wg-line);\n  background: rgba(8, 16, 30, 0.92);\n  color: #e8f2ff;\n  font-size: 12px;\n}\n.sample-dot {\n  flex: none;\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  background: var(--wg-accent);\n  box-shadow: 0 0 8px rgba(155, 217, 255, 0.7);\n}\n.sample-bar b {\n  min-width: 0;\n  overflow: hidden;\n  font-weight: 600;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.sample-bar small {\n  flex: none;\n  margin-left: auto;\n  font-size: 11px;\n}\n.sample-view {\n  position: relative;\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n  background: var(--dsw-alias-bg-base, #0d131e);\n}\n.sample-live {\n  position: absolute;\n  left: 0;\n  top: 0;\n  display: block;\n  max-width: none;\n  border: 0;\n  background: transparent;\n  transform-origin: 0 0;\n  pointer-events: none;\n}\n.sample-fallback {\n  --pv-bg: var(--dsw-alias-bg-base, #12151c);\n  --pv-layer: var(--dsw-alias-bg-layer-1, #1c2029);\n  --pv-layer2: var(--dsw-alias-bg-layer-2, #252b36);\n  --pv-text: var(--dsw-alias-label-primary, #eef3fa);\n  --pv-muted: var(--dsw-alias-label-secondary, #aeb9ca);\n  --pv-line: var(--dsw-alias-border-l2, rgba(255, 255, 255, 0.1));\n  --pv-bubble: var(--dsw-specific-bubble, #1e2c3f);\n  position: absolute;\n  inset: 0;\n  display: grid;\n  place-items: center;\n  padding: 20px;\n  overflow: hidden;\n  background: radial-gradient(90% 70% at 100% 0%, rgba(77, 147, 248, 0.09), transparent 60%), var(--pv-bg);\n  color: var(--pv-text);\n  font:\n    13.5px/1.6 'Segoe UI',\n    'Microsoft YaHei UI',\n    'PingFang SC',\n    sans-serif;\n}\n.sample-fallback * {\n  box-sizing: border-box;\n}\n.pv-icon {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  justify-content: center;\n  width: 16px;\n  height: 16px;\n  vertical-align: -3px;\n}\n.pv-icon svg {\n  display: block;\n  width: 100%;\n  height: 100%;\n  fill: none;\n  stroke: currentColor;\n  stroke-width: 1.6;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n}\n.pv-composer {\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  width: min(100%, 550px);\n  padding: 13px 15px 11px;\n  border-radius: 20px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);\n}\n.pv-composer-input {\n  display: flex;\n  align-items: center;\n  min-height: 26px;\n  gap: 2px;\n  color: var(--pv-muted);\n  font-size: 14px;\n}\n.pv-caret {\n  display: inline-block;\n  flex: none;\n  width: 1.5px;\n  height: 15px;\n  margin-left: 2px;\n  background: currentColor;\n}\n.pv-composer-row {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 7px;\n  color: var(--pv-muted);\n}\n.pv-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  padding: 4px 9px;\n  border-radius: 8px;\n  border: 1px solid rgba(255, 255, 255, 0.055);\n  background: rgba(255, 255, 255, 0.045);\n  font-size: 11.5px;\n  white-space: nowrap;\n}\n.pv-chip .pv-icon {\n  width: 13px;\n  height: 13px;\n  vertical-align: 0;\n}\n.pv-circle {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border-radius: 9px;\n  background: rgba(255, 255, 255, 0.05);\n  color: var(--pv-text);\n}\n.pv-send {\n  display: inline-flex;\n  flex: none;\n  align-items: center;\n  justify-content: center;\n  width: 29px;\n  height: 29px;\n  margin-left: auto;\n  border-radius: 50%;\n  background: #dceeff;\n  color: #102033;\n}\n.pv-send .pv-icon {\n  width: 15px;\n  height: 15px;\n}\n.pv-toolbar-wrap {\n  width: auto;\n  padding: 12px 14px;\n  gap: 0;\n}\n.pv-titlebar {\n  display: flex;\n  align-items: center;\n  gap: 16px;\n  width: min(100%, 560px);\n  height: 56px;\n  padding: 0 18px;\n  border-radius: 12px;\n  border: 1px solid var(--pv-line);\n  background: rgba(10, 16, 28, 0.55);\n  color: var(--pv-text);\n  font-size: 13px;\n}\n.pv-titlebar .pv-menu-label {\n  opacity: 0.9;\n}\n.pv-titlebar .pv-menu-spacer {\n  flex: 1;\n}\n.pv-titlebar .pv-win {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border-radius: 6px;\n  color: var(--pv-text);\n  font-size: 16px;\n  line-height: 1;\n}\n.pv-side {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  width: 248px;\n  max-width: 100%;\n  padding: 14px 12px;\n  border-radius: 14px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);\n}\n.pv-brand {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  margin-bottom: 9px;\n  font-size: 14px;\n}\n.pv-brandmark {\n  display: block;\n  width: 20px;\n  height: 20px;\n  border-radius: 6px;\n  background: linear-gradient(135deg, #ff6a63, #d9454c);\n}\n.pv-brand em {\n  padding: 1px 4px;\n  border-radius: 3px;\n  background: #dd4a50;\n  color: #fff;\n  font-style: normal;\n  font-size: 9px;\n  font-weight: 700;\n  letter-spacing: 0.04em;\n}\n.pv-newchat {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  height: 33px;\n  padding: 0 10px;\n  margin-bottom: 5px;\n  border-radius: 9px;\n  border: 1px solid var(--pv-line);\n  background: rgba(255, 255, 255, 0.055);\n  color: var(--pv-text);\n  font-size: 12.5px;\n}\n.pv-navrow {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-height: 30px;\n  padding: 0 9px;\n  border-radius: 8px;\n  color: var(--pv-muted);\n  font-size: 12.5px;\n  white-space: nowrap;\n}\n.pv-navrow.pv-on {\n  background: rgba(255, 255, 255, 0.085);\n  color: var(--pv-text);\n}\n.pv-button {\n  margin-bottom: 5px;\n  border: 1px solid rgba(255, 255, 255, 0.04);\n  background: rgba(255, 255, 255, 0.035);\n}\n.pv-sidelabel {\n  margin: 8px 9px 3px;\n  font-size: 10.5px;\n  letter-spacing: 0.08em;\n  color: var(--pv-muted);\n  opacity: 0.8;\n}\n.pv-hero {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 10px;\n  text-align: center;\n}\n.pv-hero-title {\n  padding: 4px 10px;\n  border-radius: 10px;\n  font-size: 31px;\n  font-weight: 600;\n  letter-spacing: 0.06em;\n  line-height: 1.3;\n}\n.pv-hero-sub {\n  color: var(--pv-muted);\n  font-size: 13px;\n}\n.pv-chatbg {\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n  width: min(100%, 560px);\n  min-height: 210px;\n  padding: 16px 18px;\n  border-radius: 14px;\n  border: 1px solid var(--pv-line);\n  background: linear-gradient(160deg, rgba(78, 132, 186, 0.28), rgba(34, 58, 92, 0.3));\n  color: var(--pv-text);\n}\n.pv-chatbg-title {\n  color: var(--pv-muted);\n  font-size: 11px;\n  letter-spacing: 0.1em;\n}\n.pv-chatbg-bubble {\n  align-self: flex-start;\n  max-width: 78%;\n  padding: 7px 11px;\n  border-radius: 10px;\n  background: rgba(10, 20, 35, 0.42);\n  font-size: 12px;\n}\n.pv-chatbg-me {\n  align-self: flex-end;\n  background: rgba(77, 147, 248, 0.25);\n}\n.pv-chatbg-input {\n  margin-top: auto;\n  padding: 9px 11px;\n  border-radius: 10px;\n  background: rgba(10, 20, 35, 0.42);\n  color: var(--pv-muted);\n  font-size: 12px;\n}\n.pv-turn {\n  display: flex;\n  width: 100%;\n}\n.pv-turn-user {\n  justify-content: flex-end;\n}\n.pv-bubble {\n  max-width: 420px;\n  padding: 10px 16px;\n  border-radius: 16px;\n  background: var(--pv-bubble);\n  font-size: 13.5px;\n  line-height: 1.65;\n}\n.pv-md {\n  max-width: 480px;\n  padding: 6px 10px;\n  border-radius: 12px;\n  font-size: 13.5px;\n  line-height: 1.75;\n}\n.pv-md p {\n  margin: 0 0 8px;\n}\n.pv-md p:last-child {\n  margin-bottom: 0;\n}\n.pv-md ul {\n  margin: 4px 0 8px;\n  padding-left: 20px;\n}\n.pv-md li {\n  margin: 2px 0;\n}\n.pv-editor {\n  display: flex;\n  align-items: flex-start;\n  gap: 2px;\n  width: min(100%, 540px);\n  min-height: 118px;\n  padding: 14px 16px;\n  border-radius: 13px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  color: var(--pv-text);\n  font-size: 13.5px;\n  line-height: 1.65;\n}\n.pv-code {\n  display: flex;\n  flex-direction: column;\n  width: min(100%, 540px);\n}\n.pv-code-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0 4px 6px;\n  color: var(--pv-muted);\n  font-size: 11.5px;\n}\n.pv-code-head span {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.pv-code-head .pv-icon {\n  width: 12px;\n  height: 12px;\n  vertical-align: 0;\n}\n.pv-code pre {\n  margin: 0;\n  padding: 13px 15px;\n  border-radius: 12px;\n  border: 1px solid rgba(255, 255, 255, 0.06);\n  background: rgba(0, 0, 0, 0.34);\n  color: #dbe8fa;\n  font:\n    12.5px/1.65 Consolas,\n    'Courier New',\n    monospace;\n  white-space: pre-wrap;\n  overflow-wrap: anywhere;\n}\n.pv-paragraph {\n  max-width: 490px;\n  margin: 0;\n  padding: 8px 10px;\n  border-radius: 10px;\n  color: var(--pv-text);\n  font-size: 13.5px;\n  line-height: 1.8;\n}\n.pv-link {\n  padding: 1px 3px;\n  border-radius: 4px;\n  color: #7cbcff;\n  text-decoration: underline;\n  text-underline-offset: 3px;\n  cursor: default;\n}\n.pv-menu {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  width: 228px;\n  padding: 6px;\n  border-radius: 12px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);\n}\n.pv-menu-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 8px 10px;\n  border-radius: 8px;\n  color: var(--pv-text);\n  font-size: 12.5px;\n}\n.pv-menu-item kbd {\n  color: var(--pv-muted);\n  font:\n    11px Consolas,\n    monospace;\n  opacity: 0.8;\n}\n.pv-danger {\n  color: #ff9aa8;\n}\n.pv-menu-line {\n  display: block;\n  height: 1px;\n  margin: 4px 6px;\n  background: var(--pv-line);\n}\n.pv-dialog {\n  width: min(100%, 390px);\n  padding: 19px 20px 17px;\n  border-radius: 16px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35);\n}\n.pv-dialog h4 {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 650;\n}\n.pv-dialog p {\n  margin: 8px 0 16px;\n  color: var(--pv-muted);\n  font-size: 12.5px;\n  line-height: 1.65;\n}\n.pv-dialog-actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n}\n.pv-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 32px;\n  padding: 0 14px;\n  border-radius: 9px;\n  border: 1px solid var(--pv-line);\n  background: rgba(255, 255, 255, 0.06);\n  color: var(--pv-text);\n  font-size: 12.5px;\n  white-space: nowrap;\n}\n.pv-btn-primary {\n  border-color: transparent;\n  background: linear-gradient(115deg, #c8efff, #94d2ff);\n  color: #062137;\n  font-weight: 600;\n}\n.pv-btn-danger {\n  border-color: transparent;\n  background: #ffb3bf;\n  color: #3a0b16;\n  font-weight: 600;\n}\n.pv-btn-ghost {\n  background: transparent;\n}\n.pv-btns {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 10px;\n}\n.pv-dock {\n  width: min(100%, 390px);\n  overflow: hidden;\n  border-radius: 14px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.26);\n}\n.pv-dock-tabs {\n  display: flex;\n  gap: 4px;\n  padding: 8px 10px 0;\n  border-bottom: 1px solid var(--pv-line);\n}\n.pv-dock-tab {\n  padding: 5px 10px 9px;\n  border-bottom: 2px solid transparent;\n  color: var(--pv-muted);\n  font-size: 12px;\n}\n.pv-dock-tab.pv-on {\n  border-bottom-color: #8fcfff;\n  color: var(--pv-text);\n}\n.pv-dock-body {\n  padding: 10px 12px;\n  font-size: 12px;\n  line-height: 1.9;\n}\n.pv-tree-row {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  color: var(--pv-muted);\n}\n.pv-tree-row .pv-icon {\n  width: 12px;\n  height: 12px;\n  vertical-align: 0;\n}\n.pv-tree-row.pv-indent {\n  padding-left: 20px;\n}\n.pv-terminal {\n  color: #cbd8ea;\n  font:\n    12px/1.9 Consolas,\n    'Courier New',\n    monospace;\n}\n.pv-terminal b {\n  color: #8fcfff;\n  font-weight: 500;\n}\n.pv-ok {\n  display: flex;\n  align-items: center;\n  gap: 5px;\n  color: #8de3c5;\n}\n.pv-ok .pv-icon {\n  width: 12px;\n  height: 12px;\n  vertical-align: 0;\n}\n.pv-typo {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 8px 10px;\n  border-radius: 12px;\n  text-align: center;\n}\n.pv-typo-title {\n  font-size: 26px;\n  font-weight: 600;\n  letter-spacing: 0.05em;\n}\n.pv-typo-body {\n  color: var(--pv-muted);\n  font-size: 13.5px;\n}\n.pv-typo-small {\n  color: var(--pv-muted);\n  font-size: 11px;\n  letter-spacing: 0.04em;\n  opacity: 0.8;\n}\n.pv-custom {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 9px;\n  max-width: min(100%, 480px);\n  text-align: center;\n}\n.pv-custom-tag {\n  color: var(--pv-muted);\n  font-size: 10.5px;\n  letter-spacing: 0.12em;\n}\n.pv-custom-chip {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 34px;\n  max-width: 100%;\n  padding: 6px 15px;\n  border-radius: 10px;\n  border: 1px solid var(--pv-line);\n  background: var(--pv-layer);\n  color: var(--pv-text);\n  font-size: 13px;\n  overflow-wrap: anywhere;\n}\n.pv-custom code {\n  max-width: 100%;\n  padding: 5px 8px;\n  border-radius: 6px;\n  background: rgba(0, 0, 0, 0.25);\n  color: #9fc4e8;\n  font:\n    11px/1.5 Consolas,\n    monospace;\n  overflow-wrap: anywhere;\n}\n.pv-custom small {\n  color: var(--pv-muted);\n  font-size: 11.5px;\n}\n#light {\n  padding: 8px 16px 10px;\n  border-radius: 14px;\n  background: rgba(255, 255, 255, 0.032);\n}\n.lab :is(input[type='text'], input[type='search'], textarea, select) {\n  min-width: 0;\n  max-width: 100%;\n  padding: 7px 9px;\n  border-radius: 9px;\n  border: 1px solid var(--wg-line);\n  background: rgba(7, 17, 33, 0.7);\n  color: #dfefff;\n  font: inherit;\n  cursor: text;\n}\n.lab select {\n  cursor: pointer;\n  font-size: 12.5px;\n}\n.lab textarea {\n  resize: vertical;\n  width: 100%;\n}\n.lab input[type='checkbox'] {\n  width: 16px;\n  height: 16px;\n  accent-color: var(--wg-accent);\n}\n.lab input {\n  accent-color: var(--wg-accent);\n}\n.lab input[type='color'] {\n  width: 56px;\n  height: 30px;\n  padding: 0;\n  background: none;\n}\n.lab input[type='color']::-webkit-color-swatch {\n  border: 1px solid rgba(255, 255, 255, 0.25);\n  border-radius: 6px;\n}\n.slider,\n.field {\n  justify-content: space-between;\n  min-height: 30px;\n  margin: 5px 0;\n  color: #c6d5e8;\n  font-size: 12.5px;\n}\n.slider {\n  display: grid;\n  grid-template-columns: 64px minmax(0, 1fr) 42px;\n  align-items: center;\n  gap: 9px;\n}\n.slider input {\n  width: 100%;\n  height: 4px;\n  margin: 0;\n  accent-color: var(--wg-accent);\n}\n.field input[type='text'],\n.field select {\n  max-width: 76%;\n}\n.pair {\n  gap: 20px;\n}\n.pair label {\n  flex: 1;\n}\n.stack {\n  padding-bottom: 10px;\n  border-bottom: 1px solid var(--wg-line);\n}\n.stack .tools {\n  gap: 6px;\n}\n.stack .tools button {\n  height: auto;\n  padding: 4px 2px;\n  color: var(--wg-accent);\n  font-size: 12px;\n  background: transparent;\n  box-shadow: none;\n}\n#layers {\n  max-height: 122px;\n  overflow: auto;\n}\n#layers > div {\n  padding: 6px 9px;\n  border-radius: 8px;\n  font-size: 12.5px;\n}\n#layers > div:hover {\n  background: rgba(255, 255, 255, 0.05);\n}\n#layers button:first-child {\n  display: block;\n  flex: 1;\n  overflow: hidden;\n  text-align: left;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n#layers button + button {\n  color: #a6cce8;\n  font-size: 12px;\n}\n#clearAll {\n  margin-top: 10px;\n}\n.sources {\n  gap: 12px;\n  margin: 2px 0 16px;\n}\n.sources button {\n  flex: 1;\n  justify-content: flex-start;\n  gap: 14px;\n  height: auto;\n  padding: 18px;\n  border-radius: 14px;\n  font-size: 14px;\n  text-align: left;\n  white-space: normal;\n  background: rgba(255, 255, 255, 0.04);\n  box-shadow: inset 0 0 0 1px var(--wg-line);\n}\n.sources button:hover {\n  background: var(--wg-accent-soft);\n  box-shadow: inset 0 0 0 1px var(--wg-line-strong);\n}\n.sources svg {\n  width: 23px;\n  height: 23px;\n  color: var(--wg-accent);\n}\n.sources small {\n  display: block;\n  margin-top: 4px;\n  font-size: 11.5px;\n  color: var(--wg-muted);\n}\n#summary,\n.hint {\n  color: var(--wg-muted);\n  font-size: 12px;\n  line-height: 1.65;\n  overflow-wrap: anywhere;\n}\n.results {\n  flex: 1;\n  min-height: 170px;\n  padding: 12px;\n  overflow: auto;\n  border-radius: 14px;\n  border: 1px solid var(--wg-line);\n  background: rgba(3, 9, 19, 0.4);\n  color: #bcd0e8;\n}\n.results p {\n  margin: 70px auto;\n  text-align: center;\n  color: var(--wg-muted);\n  font-size: 13px;\n}\n.results label {\n  padding: 8px;\n  border-radius: 9px;\n  cursor: pointer;\n}\n.results label:hover {\n  background: rgba(255, 255, 255, 0.05);\n}\n.results img {\n  flex: none;\n  width: 96px;\n  height: 54px;\n  object-fit: cover;\n  border-radius: 7px;\n}\n.results span {\n  flex: 1;\n  overflow-wrap: anywhere;\n  font-size: 13px;\n}\n.results small {\n  flex: none;\n  max-width: 45%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: var(--wg-muted);\n  font-size: 11.5px;\n}\n.results label:has(:checked) {\n  background: var(--wg-accent-soft);\n}\n.results i {\n  display: inline-block;\n  width: 10px;\n  height: 10px;\n  margin-right: 5px;\n  vertical-align: -1px;\n  border-radius: 50%;\n  border: 1px solid rgba(255, 255, 255, 0.45);\n}\n.lab .presets {\n  margin-bottom: 12px;\n}\n.presets label {\n  flex-wrap: wrap;\n  gap: 8px;\n  color: var(--wg-muted);\n  font-size: 12px;\n}\n.presets select {\n  max-width: 100%;\n}\n.presets small {\n  display: block;\n  margin-left: 2px;\n  font-size: 11.5px;\n  color: var(--wg-muted);\n}\n.steam {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(min(100%, 207px), 1fr));\n  gap: 12px;\n  align-content: start;\n}\n.steam label {\n  position: relative;\n  display: grid;\n  grid-template-columns: 100%;\n  grid-template-rows: auto auto auto;\n  align-content: start;\n  gap: 5px;\n  padding: 6px 6px 10px;\n  border-radius: 12px;\n  background: rgba(255, 255, 255, 0.035);\n  transition: box-shadow 0.2s;\n}\n.steam label:hover {\n  background: rgba(255, 255, 255, 0.06);\n}\n.steam label::before,\n.steam img,\n.steam video {\n  grid-area: 1 / 1;\n  width: 100%;\n  height: auto;\n  aspect-ratio: 16 / 9;\n  border-radius: 9px;\n  object-fit: cover;\n}\n.steam label::before {\n  content: '';\n  background: #14253f;\n}\n.steam video {\n  z-index: 1;\n  pointer-events: none;\n}\n.steam input {\n  position: absolute;\n  left: 11px;\n  top: 11px;\n  z-index: 2;\n  cursor: pointer;\n  box-shadow: 0 0 0 3px rgba(9, 19, 40, 0.45);\n}\n.steam label:has(input:checked) {\n  box-shadow:\n    inset 0 0 0 2px var(--wg-accent),\n    0 0 14px rgba(109, 192, 255, 0.18);\n}\n.steam label:has(input:disabled) {\n  opacity: 0.58;\n}\n.steam label span,\n.steam label small {\n  padding-inline: 4px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  color: #fff;\n}\n.steam label span {\n  margin-top: 2px;\n}\n.steam label small {\n  display: block;\n  font-size: 11.5px;\n  color: var(--wg-muted);\n}\n.frame-board {\n  position: relative;\n  display: grid;\n  place-items: center;\n  flex: 1;\n  min-height: 220px;\n  margin: 0 0 12px;\n  border-radius: 14px;\n  border: 1px solid var(--wg-line);\n  background: repeating-conic-gradient(#101729 0 25%, #182031 0 50%) 50% / 24px 24px;\n}\n.frame-view {\n  position: absolute;\n  overflow: hidden;\n  outline: 1px solid rgba(135, 221, 255, 0.5);\n  cursor: grab;\n  touch-action: none;\n}\n.frame-view:active {\n  cursor: grabbing;\n}\n\n@media (max-width: 860px) {\n  .columns {\n    grid-template-columns: minmax(0, 1fr) 300px;\n    gap: 12px;\n  }\n  .inspector {\n    padding: 12px;\n  }\n  .designing:not(.peeking) .lab {\n    padding: 0 14px 14px;\n  }\n}\n@media (max-width: 760px) {\n  .designing:not(.peeking) .lab {\n    width: 96vw;\n    height: 94dvh;\n    padding: 0 12px 12px;\n  }\n  .lab header {\n    flex-wrap: wrap;\n    height: auto;\n    padding: 10px 0;\n    gap: 8px;\n  }\n  .lab h1 {\n    font-size: 15px;\n  }\n  .lab header button {\n    height: 32px;\n    padding: 0 8px;\n    font-size: 12px;\n  }\n  .columns {\n    display: block;\n    overflow: auto;\n  }\n  .inspector,\n  .desk {\n    overflow: visible;\n  }\n  .inspector {\n    margin-top: 12px;\n  }\n  .board,\n  .sample {\n    flex: none;\n    height: 44vw;\n  }\n  .sources {\n    flex-direction: column;\n    align-items: stretch;\n    gap: 8px;\n    margin-bottom: 10px;\n  }\n  .sources button {\n    padding: 10px;\n    font-size: 13px;\n  }\n  .sources small {\n    margin-top: 0;\n  }\n  .steam {\n    grid-template-columns: repeat(2, minmax(0, 1fr));\n    gap: 8px;\n  }\n  .presets label {\n    width: 100%;\n  }\n  .presets select {\n    max-width: 70%;\n  }\n}\n\n/* Wallpaper workbench */\n.designing:not(.peeking) .lab {\n  width: min(1640px, 96vw);\n  height: min(1040px, 96dvh);\n  padding: 0 24px 18px;\n  background:\n    radial-gradient(90% 40% at 0% 0%, rgba(77, 153, 213, 0.18), transparent 64%),\n    linear-gradient(165deg, rgba(10, 23, 41, 0.985), rgba(5, 13, 26, 0.99));\n}\n.studio-layout {\n  display: grid;\n  grid-template-columns: clamp(180px, 16vw, 224px) minmax(0, 1fr) clamp(270px, 23vw, 328px);\n  flex: 1;\n  gap: 16px;\n  min-height: 0;\n}\n.studio-tools,\n.studio-controls {\n  min-width: 0;\n  min-height: 0;\n  padding: 12px;\n  overflow: auto;\n  overscroll-behavior: contain;\n  border: 1px solid var(--wg-line);\n  border-radius: 15px;\n  background: rgba(255, 255, 255, 0.035);\n  scrollbar-color: rgba(130, 154, 197, 0.4) transparent;\n  scrollbar-width: thin;\n}\n.studio-tools {\n  display: flex;\n  flex-direction: column;\n  gap: 15px;\n}\n.studio-add,\n.studio-tools .stack,\n.studio-alignment {\n  padding-bottom: 12px;\n  border-bottom: 1px solid var(--wg-line);\n}\n.studio-add-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 6px;\n  margin-top: 10px;\n}\n.lab .studio-add-button {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 5px;\n  min-width: 0;\n  min-height: 62px;\n  padding: 7px 3px;\n  border: 1px solid var(--wg-line);\n  border-radius: 9px;\n  background: rgba(12, 24, 42, 0.75);\n  color: #cbdcf0;\n  font-size: 12px;\n  white-space: nowrap;\n}\n.lab .studio-add-button svg {\n  width: 18px;\n  height: 18px;\n  color: var(--wg-accent);\n}\n.lab .studio-add-button:hover {\n  border-color: var(--wg-line-strong);\n  background: var(--wg-accent-soft);\n}\n.studio-section-heading {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  min-height: 26px;\n  color: #e8f3ff;\n  font-size: 12px;\n  font-weight: 600;\n}\n.studio-count {\n  display: inline-grid;\n  min-width: 19px;\n  height: 18px;\n  margin-left: 4px;\n  padding: 0 5px;\n  place-items: center;\n  border-radius: 20px;\n  background: var(--wg-accent-soft);\n  color: var(--wg-accent);\n  font-size: 12px;\n}\n.layer-actions {\n  display: flex;\n  align-items: center;\n  gap: 2px;\n}\n.lab .layer-actions .round {\n  width: 25px;\n  height: 25px;\n  border-radius: 7px;\n  color: #c8dcef;\n}\n.lab .layer-actions svg {\n  width: 14px;\n  height: 14px;\n}\n#layers {\n  display: flex;\n  flex-direction: column;\n  max-height: 40vh;\n  margin-top: 7px;\n  overflow: auto;\n  scrollbar-width: thin;\n}\n#layers > div {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  min-height: 34px;\n  padding: 3px 5px;\n  border-radius: 7px;\n}\n#layers > div:hover {\n  background: rgba(255, 255, 255, 0.05);\n}\n#layers > div.is-selected {\n  background: rgba(155, 217, 255, 0.1);\n  box-shadow: inset 2px 0 var(--wg-accent);\n}\n#layers .studio-layer-name {\n  display: flex;\n  flex: 1;\n  align-items: center;\n  justify-content: flex-start;\n  gap: 7px;\n  min-width: 0;\n  overflow: hidden;\n  color: #d4e4f7;\n  font-size: 11px;\n  text-align: left;\n}\n#layers .studio-layer-name[aria-pressed='true'] {\n  color: #fff;\n}\n#layers .studio-layer-name .studio-layer-icon {\n  display: grid;\n  flex: none;\n  width: 22px;\n  height: 22px;\n  place-items: center;\n  border-radius: 6px;\n  background: rgba(155, 217, 255, 0.09);\n  color: var(--wg-accent);\n}\n#layers .studio-layer-icon svg {\n  width: 14px;\n  height: 14px;\n}\n#layers .studio-layer-label {\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n#layers .studio-layer-toggle {\n  display: grid;\n  flex: none;\n  width: 24px;\n  height: 24px;\n  place-items: center;\n  color: var(--wg-muted);\n}\n#layers .studio-layer-toggle svg {\n  width: 13px;\n  height: 13px;\n}\n.studio-alignment {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n  border: 0;\n}\n.align-grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 4px;\n}\n.lab .align-grid button {\n  height: 30px;\n  border: 1px solid var(--wg-line);\n  border-radius: 7px;\n  color: #cbdcf0;\n}\n.lab .align-grid svg {\n  width: 16px;\n  height: 16px;\n}\n.studio-check {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  margin: 4px 0;\n  color: #c6d5e8;\n  font-size: 11px;\n}\n.studio-check input {\n  width: 14px;\n  height: 14px;\n  margin: 0;\n  accent-color: var(--wg-accent);\n}\n.studio-desk {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n  padding: 0;\n  overflow: hidden;\n}\n.studio-toolbar {\n  display: flex;\n  flex: none;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 7px;\n  min-height: 50px;\n  padding: 0 1px 8px;\n  border-bottom: 1px solid var(--wg-line);\n}\n.lab .studio-toolbar > #title {\n  flex: 1 1 125px;\n  width: 150px;\n  max-width: none;\n  height: 33px;\n  background: rgba(7, 17, 33, 0.9);\n  font-size: 12px;\n}\n.studio-size-label,\n.studio-dimension {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  color: var(--wg-muted);\n  font-size: 12px;\n  white-space: nowrap;\n}\n.lab .studio-size-label select {\n  max-width: 145px;\n  height: 29px;\n  padding: 0 6px;\n  background: #101d31;\n  font-size: 12px;\n}\n.lab .studio-dimension input {\n  width: 55px;\n  height: 27px;\n  padding: 0 3px;\n  font-size: 12px;\n  text-align: center;\n  cursor: text;\n}\n.studio-size-mark {\n  margin: 0 -4px;\n  color: var(--wg-faint);\n}\n.studio-lock {\n  margin-left: auto;\n}\n.studio-canvas-area {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  min-width: 0;\n  min-height: 0;\n}\n.studio-canvas-area .board {\n  position: relative;\n  display: grid;\n  flex: 1;\n  place-items: center;\n  width: 100%;\n  min-width: 0;\n  min-height: 160px;\n  margin: 9px 0 4px;\n  overflow: hidden;\n  border: 1px solid rgba(170, 205, 255, 0.16);\n  border-radius: 11px;\n  background: repeating-conic-gradient(#101a2b 0 25%, #131f32 0 50%) 50%/18px 18px;\n}\n.studio-canvas-area .board canvas {\n  position: absolute;\n  max-width: calc(100% - 16px);\n  max-height: calc(100% - 16px);\n  transform-origin: center;\n  touch-action: none;\n  cursor: crosshair;\n  box-shadow:\n    0 12px 40px rgba(0, 0, 0, 0.45),\n    0 0 0 1px rgba(205, 232, 255, 0.17);\n}\n.studio-canvas-foot {\n  display: flex;\n  flex: none;\n  align-items: center;\n  gap: 7px;\n  min-height: 34px;\n  color: var(--wg-muted);\n  font-size: 12px;\n  font-variant-numeric: tabular-nums;\n}\n.studio-canvas-foot > span:first-child {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.studio-canvas-foot output {\n  min-width: 32px;\n  text-align: center;\n}\n.lab .zoom-control {\n  height: 25px;\n  min-width: 26px;\n  padding: 0 6px;\n  border: 1px solid var(--wg-line);\n  border-radius: 7px;\n  background: rgba(255, 255, 255, 0.04);\n  color: #d4e5f6;\n  font-size: 12px;\n}\n.studio-status {\n  display: flex;\n  flex: none;\n  align-items: center;\n  gap: 6px;\n  min-height: 34px;\n  padding-top: 4px;\n  color: var(--wg-muted);\n  font-size: 11px;\n}\n.studio-status > span {\n  flex: 1;\n  min-width: 0;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.lab .studio-status > button {\n  height: 26px;\n  padding: 0 7px;\n  font-size: 12px;\n}\n.lab .studio-status > button svg {\n  width: 13px;\n  height: 13px;\n}\n.studio-inspector-head {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  padding-bottom: 9px;\n  border-bottom: 1px solid var(--wg-line);\n  color: #e6f2ff;\n  font-size: 12px;\n}\n.studio-inspector-head > svg {\n  width: 16px;\n  height: 16px;\n  color: var(--wg-accent);\n}\n.lab .studio-add-background {\n  flex: none;\n  height: 25px;\n  padding: 0 8px;\n  border: 1px solid var(--wg-line);\n  border-radius: 7px;\n  background: rgba(155, 217, 255, 0.07);\n  color: var(--wg-accent);\n  font-size: 12px;\n}\n.studio-presets {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 5px;\n  padding: 9px 0;\n}\n.lab .studio-presets button {\n  min-height: 27px;\n  padding: 0 6px;\n  border: 1px solid var(--wg-line);\n  border-radius: 7px;\n  background: linear-gradient(115deg, var(--palette));\n  color: #fff;\n  font-size: 12px;\n  text-shadow: 0 1px 3px rgba(2, 8, 20, 0.55);\n}\n.studio-properties > h3,\n.studio-section > summary {\n  min-height: 30px;\n  margin: 0;\n  padding: 5px 1px 2px;\n  color: #e6f2ff;\n  font-size: 12px;\n  font-weight: 600;\n  line-height: 1.5;\n  list-style: none;\n}\n.studio-section {\n  padding-bottom: 8px;\n  border-bottom: 1px solid var(--wg-line);\n}\n.studio-section > summary {\n  cursor: pointer;\n}\n.studio-section > summary::-webkit-details-marker {\n  display: none;\n}\n.studio-section > summary::after {\n  float: right;\n  color: var(--wg-faint);\n  content: '＋';\n}\n.studio-section[open] > summary::after {\n  content: '−';\n}\n.studio-section .section-body {\n  padding-top: 4px;\n}\n.studio-properties .field,\n.studio-properties .slider,\n.studio-section .field,\n.studio-section .slider {\n  min-height: 28px;\n  margin: 3px 0;\n  font-size: 12px;\n}\n.studio-properties .slider,\n.studio-section .slider {\n  grid-template-columns: 63px minmax(0, 1fr) 37px;\n  gap: 6px;\n}\n.studio-properties .pair {\n  gap: 8px;\n}\n.studio-properties .pair .field {\n  gap: 4px;\n}\n.studio-properties .pair input[type='color'] {\n  width: 36px;\n  height: 25px;\n}\n.studio-properties .field input[type='text'],\n.studio-properties .field select,\n.studio-section .field input[type='text'],\n.studio-section .field select {\n  max-width: 72%;\n  font-size: 12px;\n}\n.studio-properties .field select,\n.studio-section .field select {\n  padding: 4px 6px;\n}\n.studio-properties textarea {\n  width: 100%;\n  margin: 5px 0;\n  background: rgba(7, 17, 33, 0.9);\n  font-size: 12px;\n  line-height: 1.55;\n}\n.studio-controls > .studio-properties {\n  padding-top: 6px;\n}\n.studio-section .section-body > small {\n  display: block;\n  margin-top: 5px;\n  font-size: 11px;\n}\n.photoOpts > h4 {\n  margin: 10px 0 4px;\n  color: #bfd2e8;\n  font-size: 12px;\n}\n.photoOpts[hidden] {\n  display: none;\n}\n@media (max-width: 1080px) {\n  .designing:not(.peeking) .lab {\n    padding: 0 14px 14px;\n  }\n  .studio-layout {\n    grid-template-columns: minmax(142px, 175px) minmax(0, 1fr) minmax(210px, 250px);\n    gap: 8px;\n  }\n  .studio-tools,\n  .studio-controls {\n    padding: 9px;\n  }\n  .lab .studio-size-label select {\n    max-width: 118px;\n  }\n  .lab .studio-dimension input {\n    width: 47px;\n  }\n}\n.studio-tools .stack {\n  flex: 1;\n  min-height: 116px;\n  display: flex;\n  flex-direction: column;\n}\n.studio-tools #layers {\n  max-height: none;\n  flex: 1;\n}\n#layers .studio-layer-name.is-hidden,\n.studio-properties[inert] {\n  opacity: 0.5;\n}\n.lab .align-grid button:hover:enabled,\n#layers .studio-layer-toggle:hover,\n.lab .zoom-control:hover {\n  background: var(--wg-accent-soft);\n  color: white;\n}\n.align-grid [data-align='2'] svg {\n  transform: scaleX(-1);\n}\n.align-grid [data-align='3'] svg,\n.align-grid [data-align='4'] svg {\n  transform: rotate(90deg);\n}\n.align-grid [data-align='5'] svg {\n  transform: rotate(-90deg);\n}\n.lab .studio-dimension input {\n  border-radius: 6px;\n  background: var(--wg-well);\n  border: 1px solid var(--wg-line);\n  width: 62px;\n}\n.studio-properties .slider input {\n  min-width: 0;\n}\n.studio-properties .slider output {\n  font-size: 11px;\n}\n.studio-properties .field.studio-check {\n  justify-content: flex-start;\n}\n.studio-tools .studio-section-heading {\n  flex-wrap: wrap;\n}\n@media (max-width: 930px) {\n  .studio-layout {\n    grid-template-columns: 1fr 1fr;\n    grid-template-rows: auto auto;\n    overflow: auto;\n  }\n  .studio-desk {\n    grid-area: 1 / 1 / 2 / -1;\n    height: clamp(330px, 58vh, 580px);\n  }\n  .studio-tools,\n  .studio-controls {\n    overflow: visible;\n  }\n  .studio-tools #layers {\n    max-height: 200px;\n    flex: none;\n  }\n  .studio-add-grid {\n    grid-template-columns: repeat(4, minmax(0, 1fr));\n  }\n}\n@media (max-width: 600px) {\n  .designing:not(.peeking) .lab {\n    width: 96vw;\n    height: 96dvh;\n    padding: 0 10px 10px;\n  }\n  .lab header .brand {\n    display: none;\n  }\n  .lab header {\n    gap: 5px;\n    margin-bottom: 10px;\n  }\n  .lab header h1 {\n    font-size: 14px;\n  }\n  .lab header button {\n    font-size: 11px;\n    padding: 0 6px;\n  }\n  .lab header button svg {\n    display: none;\n  }\n  .studio-layout {\n    display: flex;\n    flex-direction: column;\n    gap: 8px;\n  }\n  .studio-tools,\n  .studio-desk,\n  .studio-controls {\n    flex: none;\n  }\n  .studio-desk {\n    order: -1;\n  }\n  .studio-toolbar .studio-lock {\n    margin-left: 0;\n  }\n  .studio-tools {\n    display: grid;\n    grid-template-columns: minmax(0, 1fr) 116px;\n  }\n  .studio-add {\n    grid-column: span 2;\n  }\n  .studio-add-grid {\n    grid-template-columns: repeat(4, 1fr);\n  }\n  .studio-tools .studio-add-button {\n    min-height: 44px;\n  }\n  .studio-status > span {\n    font-size: 10px;\n  }\n  .studio-alignment {\n    gap: 3px;\n  }\n  .studio-canvas-area .board {\n    flex: 1;\n  }\n}\n";

  // src/gallery.ts
  var Gallery = class {
    lifetime = new AbortController();
    host = document.createElement("div");
    root = this.host.attachShadow({ mode: "open" });
    dialog;
    confirm;
    wall = new Backdrop(this.lifetime.signal);
    feature = new Preview();
    hover = new Preview();
    appearance = new Appearance(this.wall.element, this.lifetime.signal);
    workspace;
    prefs = loadPreferences();
    db;
    items = [...builtins];
    tab = "all";
    pending = "";
    revision = 0;
    timer = 0;
    toast = 0;
    target;
    isBusy = false;
    warning = "";
    disposed = false;
    presets = /* @__PURE__ */ new Map();
    polling = false;
    applyAfterInstall;
    constructor() {
      this.host.id = "whale-gallery";
      this.root.innerHTML = "<style>" + lab_default + gallery_default + stars_default + "</style>" + template;
      this.dialog = find(this.root, "dialog", HTMLDialogElement);
      this.confirm = find(this.root, "#confirm", HTMLDialogElement);
      document.body.append(this.host);
      setStars(find(this.root, ".stage .wg-stars"), 36, "#fffbe9", 72, "星芒");
      const ocean = find(this.root, ".ocean", HTMLVideoElement);
      ocean.muted = true;
      ocean.onerror = () => {
        this.notify("页面视频加载失败，请检查安装包是否完整", "error");
      };
      ocean.onloadeddata = () => {
        this.video();
      };
      ocean.src = new URL("whale-gallery/background.mp4", document.baseURI).href;
      this.dialog.onpointermove = (e) => {
        const box = this.dialog.getBoundingClientRect();
        const glow = find(this.root, ".bloom");
        glow.style.transform = "translate3d(" + String(e.clientX - box.left - 145) + "px," + String(e.clientY - box.top - 145) + "px,0)";
      };
      const observer = new MutationObserver(() => {
        this.video();
      });
      this.lifetime.signal.addEventListener(
        "abort",
        () => {
          observer.disconnect();
        },
        { once: true }
      );
      observer.observe(this.dialog, { attributes: true, attributeFilter: ["open", "class"] });
      this.bindCinema(ocean);
      this.bindControls();
      this.bindImport();
      this.render();
      void this.initialize();
    }
    async initialize() {
      try {
        const db = await openLibrary();
        if (this.lifetime.signal.aborted) {
          db.close();
          return;
        }
        this.db = db;
        const local = await readLibrary(db);
        this.items = [...local, ...builtins];
      } catch {
        this.warning = "本地存储不可用，暂时只能使用内置壁纸";
      }
      if (this.stopped()) return;
      try {
        await this.fetchPresets();
      } catch {
        this.warning = "无法读取动态壁纸状态，请稍后重新打开壁纸库";
      }
      if (this.stopped()) return;
      this.render();
      if (this.prefs.isEnabled && !this.revision) {
        const current = this.current();
        if (this.ready(current)) await this.select(current);
        else this.notify("「" + current.name + "」尚未安装，点击“安装”后即可显示", "info");
      }
    }
    current() {
      const item = this.items.find((entry) => entry.id === this.prefs.current) ?? builtins[0];
      if (!item) throw new Error("Empty gallery");
      return item;
    }
    presetOf(item) {
      return item.presetId ? this.presets.get(item.presetId) : void 0;
    }
    ready(item) {
      const preset = this.presetOf(item);
      return !preset || preset.installed || !preset.isVideo;
    }
    sizeLabel(bytes) {
      if (!bytes) return "";
      if (bytes >= 1024 * 1024 * 1024) return (bytes / 1024 / 1024 / 1024).toFixed(1) + " GB";
      if (bytes >= 1024 * 1024) return (bytes / 1024 / 1024).toFixed(1) + " MB";
      return String(Math.max(1, Math.round(bytes / 1024))) + " KB";
    }
    stopped() {
      return this.disposed || this.lifetime.signal.aborted;
    }
    hasActivePreset() {
      for (const preset of this.presets.values())
        if (preset.state === "downloading" || preset.state === "verifying" || preset.state === "cancelling")
          return true;
      return false;
    }
    presetError(code) {
      if (code === "checksum-failed" || code === "verify-failed") return "文件校验失败，请重试";
      if (code === "download-failed" || code === "server-range") return "下载失败，请检查网络或代理后重试";
      return "安装失败，请重试";
    }
    async fetchPresets() {
      const response = await fetch(new URL("whale-gallery/presets", document.baseURI).href, {
        credentials: "same-origin",
        cache: "no-store"
      });
      if (!response.ok) throw new Error("preset-status " + String(response.status));
      const data = await response.json();
      if (!data || typeof data !== "object" || !Array.isArray(data.presets))
        throw new Error("preset-status malformed");
      const previous = this.presets;
      const next = /* @__PURE__ */ new Map();
      for (const value of data.presets) {
        if (!value || typeof value !== "object") continue;
        const preset = value;
        if (typeof preset.id !== "string" || typeof preset.installed !== "boolean") continue;
        next.set(preset.id, {
          id: preset.id,
          isVideo: !!preset.isVideo,
          bytes: typeof preset.bytes === "number" ? preset.bytes : 0,
          installed: preset.installed,
          bundled: !!preset.bundled,
          state: preset.state,
          received: typeof preset.received === "number" ? preset.received : 0,
          error: typeof preset.error === "string" ? preset.error : void 0
        });
      }
      this.presets = next;
      this.updatePresetUi();
      for (const [id, now] of next) {
        const before = previous.get(id);
        if (!before) continue;
        const wasActive = before.state === "downloading" || before.state === "verifying" || before.state === "cancelling";
        const finished = !before.installed && now.installed && !now.state;
        if (finished) {
          const item = this.items.find((entry) => entry.presetId === id);
          if (!item) continue;
          const wanted = this.applyAfterInstall === item.id;
          if (wanted) this.applyAfterInstall = void 0;
          this.notify("「" + item.name + "」已安装");
          if (!this.pending && this.ready(item) && (wanted || this.prefs.current === item.id && this.prefs.isEnabled))
            void this.select(item, "已应用「" + item.name + "」");
        } else if (wasActive && now.state === "error") {
          if (this.applyAfterInstall === id) this.applyAfterInstall = void 0;
          this.notify(this.presetError(now.error), "error");
        }
      }
    }
    async pollPresets() {
      if (this.polling) return;
      this.polling = true;
      try {
        while (!this.stopped() && this.hasActivePreset()) {
          await new Promise((resolve) => {
            window.setTimeout(resolve, 500);
          });
          if (this.stopped()) break;
          try {
            await this.fetchPresets();
          } catch {
            this.notify("无法更新安装进度，请稍后重试", "error");
            break;
          }
        }
      } finally {
        this.polling = false;
      }
    }
    async installPreset(item) {
      if (!item.presetId) return;
      try {
        const response = await fetch(
          new URL("whale-gallery/presets/" + item.presetId + "/install", document.baseURI).href,
          { method: "POST", credentials: "same-origin", cache: "no-store" }
        );
        if (!response.ok) throw new Error("install " + String(response.status));
        this.notify("正在安装「" + item.name + "」…", "info");
        await this.fetchPresets();
        if (this.hasActivePreset()) void this.pollPresets();
      } catch {
        this.notify("无法开始安装，请检查插件服务是否正常", "error");
      }
    }
    async cancelPreset(item) {
      if (!item.presetId) return;
      try {
        await fetch(
          new URL("whale-gallery/presets/" + item.presetId + "/cancel", document.baseURI).href,
          { method: "POST", credentials: "same-origin", cache: "no-store" }
        );
        await this.fetchPresets();
        if (this.hasActivePreset()) void this.pollPresets();
        this.notify("已取消安装「" + item.name + "」", "info");
      } catch {
        this.notify("取消安装失败，请重试", "error");
      }
    }
    paintInstallButton(button2, item) {
      const preset = this.presetOf(item);
      if (!preset || preset.bundled && preset.installed) {
        button2.hidden = true;
        return;
      }
      button2.hidden = false;
      button2.disabled = false;
      const percent = preset.bytes ? Math.min(100, Math.max(0, Math.round((preset.received ?? 0) / preset.bytes * 100))) : 0;
      button2.style.setProperty("--preset-progress", String(percent) + "%");
      if (preset.state === "downloading" || preset.state === "cancelling") {
        const cancelling = preset.state === "cancelling";
        button2.dataset.state = "busy";
        button2.innerHTML = '<span class="install-full">' + (cancelling ? "取消中…" : "取消安装 " + String(percent) + "%") + '</span><span class="install-compact">' + (cancelling ? "取消中…" : "取消 " + String(percent) + "%") + "</span>";
        button2.title = cancelling ? "正在取消安装" : "取消安装 " + item.name + "（" + String(percent) + "%）";
        button2.setAttribute("aria-label", button2.title);
        button2.disabled = cancelling;
      } else if (preset.state === "verifying") {
        button2.dataset.state = "busy";
        button2.innerHTML = "<span>校验中</span>";
        button2.title = "正在校验 " + item.name;
        button2.setAttribute("aria-label", button2.title);
        button2.disabled = true;
      } else if (preset.state === "error") {
        button2.dataset.state = "error";
        button2.innerHTML = icon("download") + "<span>重试</span>";
        button2.title = "重新安装 " + item.name + "（" + this.presetError(preset.error) + "）";
        button2.setAttribute("aria-label", "重新安装 " + item.name);
      } else if (preset.installed) {
        button2.dataset.state = "installed";
        button2.innerHTML = icon("check") + "<span>已安装</span>";
        button2.title = item.name + " 已安装到本机";
        button2.setAttribute("aria-label", button2.title);
        button2.disabled = true;
      } else {
        button2.dataset.state = "idle";
        button2.innerHTML = icon("download") + "<span>安装</span>";
        button2.title = "安装 " + item.name + "（" + this.sizeLabel(preset.bytes) + "，需联网下载）";
        button2.setAttribute("aria-label", button2.title);
      }
    }
    refreshPresetBar() {
      const bar = find(this.root, ".preset-bar");
      const item = this.current();
      const preset = this.presetOf(item);
      if (!preset) {
        bar.hidden = true;
        return;
      }
      const visible = !(preset.bundled && preset.installed) && !this.workspace;
      bar.hidden = !visible;
      if (!visible) return;
      const percent = preset.bytes ? Math.min(100, Math.max(0, Math.round((preset.received ?? 0) / preset.bytes * 100))) : 0;
      const summary = find(bar, ".preset-summary");
      const install = find(bar, "#presetInstall", HTMLButtonElement);
      const remove = find(bar, "#presetRemove", HTMLButtonElement);
      install.hidden = false;
      if (preset.state === "downloading") {
        summary.textContent = "正在下载 " + String(percent) + "% · " + this.sizeLabel(preset.bytes);
        install.disabled = false;
        install.textContent = "取消安装";
      } else if (preset.state === "cancelling") {
        summary.textContent = "正在取消安装…";
        install.disabled = true;
        install.textContent = "取消中…";
      } else if (preset.state === "verifying") {
        summary.textContent = "正在校验安装文件…";
        install.disabled = true;
        install.textContent = "校验中…";
      } else if (preset.state === "error") {
        summary.textContent = "安装失败";
        install.disabled = false;
        install.textContent = "重试安装";
      } else if (preset.installed) {
        summary.textContent = "已安装到本机 · " + this.sizeLabel(preset.bytes);
        install.hidden = true;
      } else {
        summary.textContent = "内置动态壁纸 · " + this.sizeLabel(preset.bytes);
        install.disabled = false;
        install.textContent = "安装";
      }
      remove.hidden = !preset.installed || !!preset.state;
    }
    updatePresetUi() {
      for (const card of this.root.querySelectorAll("article[data-id]")) {
        const item = this.items.find((entry) => entry.id === card.dataset.id);
        const button2 = card.querySelector(".install");
        if (!item || !button2) continue;
        this.paintInstallButton(button2, item);
      }
      this.refreshPresetBar();
    }
    search = () => find(this.root, "#searchWall", HTMLInputElement);
    visible(tab = this.tab) {
      const query = this.search().value.trim().toLowerCase();
      return this.items.filter((item) => {
        if (query && !item.name.toLowerCase().includes(query)) return false;
        if (tab === "works") return !!item.project;
        if (tab === "collected") return !!item.collectionKey;
        if (tab === "saved") return this.prefs.favorites.includes(item.id);
        if (tab === "local") return !item.source && !item.project && !item.collectionKey;
        return true;
      });
    }
    clearNotice() {
      clearTimeout(this.toast);
      const status = find(this.root, "[role=status]");
      status.replaceChildren();
      delete status.dataset.tone;
    }
    notify(message, tone = "success") {
      const status = find(this.root, "[role=status]");
      status.dataset.tone = tone;
      const mark = document.createElement("span");
      mark.className = "notice-icon";
      mark.innerHTML = icon(tone === "error" ? "close" : tone === "info" ? "info" : "check");
      const text2 = document.createElement("span");
      text2.className = "notice-text";
      text2.textContent = message;
      status.replaceChildren(mark, text2);
      clearTimeout(this.toast);
      this.toast = window.setTimeout(
        () => {
          status.replaceChildren();
          delete status.dataset.tone;
        },
        tone === "error" ? 5e3 : 3200
      );
    }
    persist() {
      if (!savePreferences(this.prefs)) this.notify("无法保存偏好，重启后可能重置", "error");
    }
    render() {
      const items = this.visible();
      for (const tab of this.root.querySelectorAll("[data-tab]")) {
        const key3 = tab.dataset.tab;
        tab.setAttribute("aria-pressed", String(this.tab === key3));
        const count = this.visible(key3).length;
        find(tab, "small").textContent = String(count);
      }
      this.hover.clear();
      find(this.root, ".grid").replaceChildren(
        ...items.map((item) => {
          const card = makeCard(item, this.prefs.favorites.includes(item.id));
          if (this.ready(item) && (!item.source || item.isVideo)) {
            const target = find(card, ".choose");
            card.onpointerenter = () => {
              void this.hover.show(target, item, this.db, false);
            };
            card.onpointerleave = () => {
              this.hover.clear();
            };
          }
          return card;
        })
      );
      find(this.root, ".empty").textContent = items.length ? "" : this.search().value.trim() ? "当前分类中没有匹配的壁纸，试试其他名称或分类。" : this.tab === "saved" ? "点击壁纸右上角的心形，收藏喜欢的壁纸。" : this.tab === "works" ? "点击「制作壁纸」，保存的作品会出现在这里。" : this.tab === "collected" ? "点击「添加壁纸」，从文件夹或壁纸引擎中添加。" : "拖入图片或视频，或点击右上角「添加壁纸」。";
      this.refresh();
    }
    refresh() {
      const item = this.current();
      const ready = this.ready(item);
      const enabled = this.prefs.isEnabled && ready;
      const cover = find(this.root, ".cover");
      if (cover.dataset.id !== item.id) {
        const art = new Image();
        art.alt = "";
        art.src = item.isVideo ? item.thumbnail : item.source ?? item.thumbnail;
        cover.dataset.id = item.id;
        cover.append(art);
        const reveal = () => {
          art.onanimationend = null;
          art.onerror = null;
          if (cover.lastChild !== art) return;
          for (const previous of [...cover.children]) {
            if (previous !== art) previous.remove();
          }
        };
        art.onanimationend = reveal;
        art.onerror = reveal;
        if (!this.dialog.open || this.dialog.classList.contains("peeking") || matchMedia("(prefers-reduced-motion: reduce)").matches)
          reveal();
      }
      find(this.root, "h2").textContent = item.name;
      find(this.root, ".mode").textContent = this.pending ? "正在载入…" : !ready ? "尚未安装" : enabled ? "正在使用" : "已关闭壁纸";
      this.dialog.classList.toggle("off", !enabled);
      const type = (item.origin ? item.origin + (item.preset ? " · " + item.preset : "") : void 0) ?? (item.project ? "我的作品" : item.source ? "内置壁纸" : item.isVideo ? "本地视频" : "本地图片");
      find(this.root, ".description").textContent = type + "  ·  " + String(item.width) + " × " + String(item.height);
      for (const card of this.root.querySelectorAll("article")) {
        find(card, ".choose").setAttribute("aria-pressed", String(enabled && card.dataset.id === item.id));
      }
      find(this.root, "#enabled", HTMLInputElement).checked = enabled;
      find(this.root, "select", HTMLSelectElement).value = String(this.prefs.interval);
      for (const name of ["visibility", "blur"]) {
        const input = find(this.root, "#" + name, HTMLInputElement);
        input.value = String(this.prefs[name]);
        find(input.closest("label") ?? input, "output").textContent = input.value + (name === "blur" ? " px" : "%");
      }
      this.wall.adjust(this.prefs);
      find(this.root, "#full").setAttribute("aria-pressed", String(this.prefs.isFull));
      find(this.root, "#chatOnly").setAttribute("aria-pressed", String(!this.prefs.isFull));
      this.appearance.apply(item.id, enabled);
      this.updatePresetUi();
      this.live();
    }
    bindCinema(node) {
      const control = find(this.root, "#movie", HTMLButtonElement);
      const opacity = find(this.root, "#panelOpacity", HTMLInputElement);
      const value = find(this.root, ".cinema output");
      const refresh = () => {
        const { panelOpacity } = this.prefs;
        const isBackdropPaused = this.prefs.isBackdropPaused || !panelOpacity;
        control.innerHTML = icon(isBackdropPaused ? "play" : "pause");
        control.title = isBackdropPaused ? "播放页面背景" : "暂停页面背景";
        control.setAttribute("aria-label", control.title);
        control.setAttribute("aria-pressed", String(isBackdropPaused));
        opacity.value = String(panelOpacity);
        value.textContent = String(panelOpacity) + "%";
        node.style.opacity = String(panelOpacity / 100);
        this.video();
      };
      control.onclick = () => {
        this.prefs.isBackdropPaused = !this.prefs.isBackdropPaused;
        if (!this.prefs.panelOpacity) {
          this.prefs.panelOpacity = 90;
          this.prefs.isBackdropPaused = false;
        }
        refresh();
        this.persist();
        this.notify(this.prefs.isBackdropPaused ? "已暂停弹窗背景" : "已播放弹窗背景");
      };
      opacity.oninput = () => {
        this.prefs.panelOpacity = opacity.valueAsNumber;
        refresh();
        this.persist();
      };
      opacity.onchange = () => {
        this.notify("弹窗背景可见度已调整为 " + opacity.value + "%");
      };
      refresh();
    }
    video() {
      const node = find(this.root, ".ocean", HTMLVideoElement);
      if (!this.dialog.open || this.dialog.classList.contains("peeking") || document.hidden || !this.prefs.panelOpacity || this.lifetime.signal.aborted)
        node.pause();
      else if (this.prefs.isBackdropPaused) {
        node.pause();
        if (!node.readyState && node.preload !== "auto") {
          node.preload = "auto";
          node.load();
        }
      } else if (node.paused) void node.play().catch(() => void 0);
    }
    live() {
      this.video();
      if (!this.dialog.open || this.workspace || this.dialog.classList.contains("peeking") || document.hidden) {
        this.feature.clear();
        this.hover.clear();
        return;
      }
      const item = this.current();
      const container = find(this.root, ".live-cover");
      if (this.ready(item) && (!item.source || item.isVideo))
        void this.feature.show(container, item, this.db, false);
      else this.feature.clear();
    }
    async select(item, notice) {
      if (!this.ready(item)) {
        this.notify("「" + item.name + "」尚未安装，请先点击“安装”", "info");
        this.refresh();
        return false;
      }
      const revision = ++this.revision;
      this.pending = item.id;
      find(this.root, ".mode").textContent = "正在载入…";
      try {
        if (!await this.wall.switchTo(item, this.db) || this.revision !== revision) return false;
        this.prefs.current = item.id;
        this.prefs.isEnabled = true;
        this.persist();
        if (notice) this.notify(notice);
        return true;
      } catch {
        if (revision !== this.revision) return false;
        this.notify("加载失败，已保留原背景", "error");
        if (!this.wall.element.dataset.current) this.prefs.isEnabled = false;
        return false;
      } finally {
        if (revision === this.revision) {
          this.pending = "";
          this.refresh();
          this.schedule();
        }
      }
    }
    move(step, isAutomatic = false) {
      const available = this.items.filter((entry) => this.ready(entry));
      const group = this.visible().filter((entry) => this.ready(entry));
      const items = isAutomatic || !group.length ? available : group;
      if (!items.length) return;
      const at = items.findIndex((entry) => entry.id === (this.pending || this.prefs.current));
      const skip = step || 1 + Math.floor(Math.random() * (items.length - 1));
      const next = items[at < 0 ? 0 : (at + skip + items.length) % items.length];
      if (next) void this.select(next, isAutomatic ? void 0 : "已应用「" + next.name + "」");
    }
    schedule() {
      clearTimeout(this.timer);
      if (!this.prefs.interval || !this.prefs.isEnabled || !this.ready(this.current()) || document.hidden || this.dialog.open)
        return;
      this.timer = window.setTimeout(() => {
        this.move(1, true);
      }, this.prefs.interval * 6e4);
    }
    pause() {
      this.revision++;
      this.pending = "";
      this.prefs.isEnabled = false;
      this.wall.clear();
      this.persist();
      this.refresh();
      this.schedule();
    }
    dispatchClick(event) {
      if (!(event.target instanceof Element)) return;
      const button2 = event.target.closest("button");
      if (!button2) return;
      if (button2.dataset.tab) {
        this.tab = button2.dataset.tab;
        this.render();
        find(this.root, ".scroll").scrollTop = 0;
        return;
      }
      const id = button2.closest("article")?.dataset.id;
      const item = this.items.find((entry) => entry.id === id);
      if (!item) return;
      if (button2.classList.contains("choose")) {
        if (!this.ready(item)) {
          this.applyAfterInstall = item.id;
          void this.installPreset(item);
          return;
        }
        const active = this.prefs.current === item.id && this.wall.element.dataset.current === item.id;
        void this.select(item, active ? "「" + item.name + "」正在使用" : "已应用「" + item.name + "」");
      }
      if (button2.classList.contains("install")) {
        const preset = this.presetOf(item);
        if (!preset) return;
        if (preset.state === "downloading") void this.cancelPreset(item);
        else if (!preset.installed && preset.state !== "verifying" && preset.state !== "cancelling")
          void this.installPreset(item);
        return;
      }
      if (button2.classList.contains("favorite")) {
        const list = this.prefs.favorites;
        const saved = list.includes(item.id);
        this.prefs.favorites = saved ? list.filter((entry) => entry !== item.id) : [...list, item.id];
        this.persist();
        this.render();
        this.notify(saved ? "已取消收藏「" + item.name + "」" : "已收藏「" + item.name + "」");
      }
      if (button2.classList.contains("delete") && !item.source) {
        this.target = item;
        find(this.confirm, "h3").textContent = "移除这张壁纸？";
        find(this.confirm, "p").textContent = "“" + item.name + "” 将从本地壁纸库移除，电脑上的源文件会保留。";
        this.confirm.showModal();
      }
    }
    async remove() {
      const item = this.target;
      this.confirm.close();
      if (!item) return;
      if (item.presetId) {
        await this.uninstallPreset(item);
        return;
      }
      if (!this.db || item.source) return;
      try {
        await updateLibrary(this.db, item);
        this.appearance.remove(item.id);
        deleteFrame(item.id);
        if (this.lifetime.signal.aborted) return;
        this.items = this.items.filter((entry) => entry.id !== item.id);
        this.prefs.favorites = this.prefs.favorites.filter((id) => id !== item.id);
        const isSelected = this.prefs.current === item.id;
        if (isSelected) this.prefs.current = builtins[0]?.id ?? "";
        if (isSelected && this.prefs.isEnabled || this.pending === item.id)
          await this.select(this.current());
        this.render();
        this.persist();
        this.notify("已移除「" + item.name + "」");
      } catch {
        this.notify("移除失败，请重试", "error");
      }
    }
    async uninstallPreset(item) {
      if (!item.presetId) return;
      const preset = this.presetOf(item);
      const size = this.sizeLabel(preset?.bytes ?? 0);
      if (this.prefs.current === item.id) {
        const fallback = builtins.find((entry) => !entry.isVideo) ?? builtins[0];
        if (fallback) {
          this.prefs.current = fallback.id;
          if (this.prefs.isEnabled) await this.select(fallback);
        }
      }
      try {
        const response = await fetch(
          new URL("whale-gallery/presets/" + item.presetId, document.baseURI).href,
          { method: "DELETE", credentials: "same-origin", cache: "no-store" }
        );
        if (!response.ok) throw new Error("remove " + String(response.status));
        this.appearance.remove(item.id);
        deleteFrame(item.id);
        this.persist();
        await this.fetchPresets();
        this.render();
        this.notify("已卸载「" + item.name + "」" + (size ? "，释放 " + size : ""));
      } catch {
        this.notify("卸载失败，请重试", "error");
      }
    }
    leave() {
      this.workspace?.abort();
      this.workspace = void 0;
      this.dialog.classList.remove("designing", "peeking");
      find(this.root, ".lab").replaceChildren();
      find(this.root, "#return").textContent = "返回壁纸库";
      this.refresh();
    }
    enter(mode) {
      this.clearNotice();
      if (!this.db || this.isBusy || this.pending) {
        this.notify("请等待壁纸库加载完成", "info");
        return;
      }
      if (mode === "theme" && !this.prefs.isEnabled) {
        this.notify("请先开启显示壁纸", "info");
        return;
      }
      const root = find(this.root, ".lab");
      const ctrl = new AbortController();
      this.workspace = ctrl;
      const work = {
        db: this.db,
        signal: ctrl.signal,
        root,
        item: this.current(),
        items: this.items,
        notify: (message, tone) => {
          this.notify(message, tone);
        },
        back: () => {
          this.leave();
        },
        accept: async (items) => {
          if (ctrl.signal.aborted || !items[0]) return;
          this.items = [...items, ...this.items];
          this.search().value = "";
          this.tab = items[0].project ? "works" : "collected";
          this.leave();
          this.render();
          find(this.root, ".scroll").scrollTop = 0;
          await this.select(items[0]);
        }
      };
      this.dialog.classList.add("designing");
      this.live();
      find(this.root, "#return").textContent = "返回界面样式";
      if (mode === "studio")
        void studio(work).catch(() => {
          if (!ctrl.signal.aborted) {
            this.leave();
            this.notify("工作台打开失败", "error");
          }
        });
      else if (mode === "theme") customize(work, this.appearance);
      else if (mode === "frame") framing(work, this.wall.element);
      else collect(work, mode === "sync");
      find(root, "#back").onclick = work.back;
    }
    bindControls() {
      const signal = this.lifetime.signal;
      const click = (id, fn) => {
        find(this.root, "#" + id).onclick = fn;
      };
      click("create", () => {
        this.enter("studio");
      });
      click("openTheme", () => {
        this.enter("theme");
      });
      this.search().oninput = () => {
        this.render();
        find(this.root, ".scroll").scrollTop = 0;
      };
      const density = (dense) => {
        find(this.root, ".grid").classList.toggle("dense", dense);
        find(this.root, "#dense").setAttribute("aria-pressed", String(dense));
        find(this.root, "#normal").setAttribute("aria-pressed", String(!dense));
      };
      density(false);
      click("dense", () => {
        density(true);
      });
      click("normal", () => {
        density(false);
      });
      for (const id of ["studio", "theme", "collect", "frame", "sync"])
        click(id, () => {
          this.enter(id);
        });
      for (const menu of this.root.querySelectorAll("details.menu")) {
        menu.addEventListener("click", (event) => {
          if (event.target instanceof Element && event.target.closest(".menu-panel button")) menu.open = false;
        });
      }
      for (const summary of this.root.querySelectorAll("details.menu > summary"))
        summary.addEventListener("click", () => {
          for (const menu of this.root.querySelectorAll("details.menu"))
            if (menu !== summary.parentElement) menu.open = false;
        });
      for (const id of ["full", "chatOnly"])
        click(id, () => {
          this.prefs.isFull = id === "full";
          this.refresh();
          this.persist();
          this.notify(id === "full" ? "已切换为铺满窗口" : "已切换为仅聊天区");
        });
      click("close", () => {
        this.dialog.close();
      });
      click("prev", () => {
        this.move(-1);
      });
      click("next", () => {
        this.move(1);
      });
      click("shuffle", () => {
        this.move(0);
      });
      click("preview", () => {
        this.dialog.classList.add("peeking");
        this.live();
        find(this.root, "#return").focus();
      });
      click("return", () => {
        this.dialog.classList.remove("peeking");
        this.live();
      });
      click("peekPrev", () => {
        this.move(-1);
      });
      click("peekNext", () => {
        this.move(1);
      });
      click("cancel", () => {
        this.confirm.close();
      });
      click("remove", () => {
        void this.remove();
      });
      click("presetInstall", () => {
        const item = this.current();
        const preset = this.presetOf(item);
        if (!preset) return;
        if (preset.state === "downloading") void this.cancelPreset(item);
        else if (!preset.installed && preset.state !== "verifying" && preset.state !== "cancelling")
          void this.installPreset(item);
      });
      click("presetRemove", () => {
        const item = this.current();
        const preset = this.presetOf(item);
        if (!preset?.installed || preset.bundled || preset.state) return;
        this.target = item;
        find(this.confirm, "h3").textContent = "卸载这张动态壁纸？";
        find(this.confirm, "p").textContent = "“" + item.name + "”将从本机移除（释放 " + this.sizeLabel(preset.bytes) + "），之后可随时重新安装。";
        this.confirm.showModal();
      });
      click("reset", () => {
        this.prefs.visibility = 66;
        this.prefs.blur = 0;
        this.refresh();
        this.persist();
        this.notify("已恢复默认显示设置");
      });
      const toggle = find(this.root, "#enabled", HTMLInputElement);
      toggle.onchange = () => {
        if (toggle.checked) void this.select(this.current(), "已开启显示壁纸");
        else {
          this.pause();
          this.notify("已关闭显示壁纸");
        }
      };
      const interval = find(this.root, "select", HTMLSelectElement);
      interval.onchange = () => {
        this.prefs.interval = Number(interval.value);
        this.persist();
        this.schedule();
        this.notify(
          this.prefs.interval ? "已开启轮播：每 " + String(this.prefs.interval) + " 分钟" : "已关闭轮播"
        );
      };
      for (const key3 of ["visibility", "blur"]) {
        const input = find(this.root, "#" + key3, HTMLInputElement);
        input.oninput = () => {
          this.prefs[key3] = input.valueAsNumber;
          this.refresh();
          this.persist();
        };
        input.onchange = () => {
          this.notify(
            key3 === "blur" ? "模糊已调整为 " + input.value + " px" : "可见度已调整为 " + input.value + "%"
          );
        };
      }
      this.dialog.onclick = (event) => {
        if (this.workspace) return;
        for (const menu of this.root.querySelectorAll("details.menu"))
          if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false;
        if (event.target === this.dialog) {
          this.dialog.close();
          return;
        }
        this.dispatchClick(event);
      };
      this.dialog.onclose = () => {
        if (this.dialog.classList.contains("picking") || this.dialog.open) return;
        if (this.workspace) this.leave();
        for (const menu of this.root.querySelectorAll("details.menu")) menu.open = false;
        this.clearNotice();
        this.dialog.classList.remove("peeking", "drag");
        this.live();
        this.schedule();
      };
      this.dialog.oncancel = (event) => {
        if (this.dialog.classList.contains("peeking")) {
          event.preventDefault();
          this.dialog.classList.remove("peeking");
          this.live();
        } else if (this.workspace) {
          event.preventDefault();
          if (!find(this.root, "#back", HTMLButtonElement).disabled && !find(this.root, ".lab").inert)
            this.leave();
        }
      };
      this.dialog.onkeydown = (event) => {
        if (event.key === "Escape") {
          const menus = [...this.root.querySelectorAll("details.menu")].filter(
            (menu) => menu.open
          );
          if (menus.length) {
            event.preventDefault();
            for (const menu of menus) menu.open = false;
            return;
          }
        }
        if (this.workspace || this.confirm.open || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)
          return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          this.move(event.key === "ArrowLeft" ? -1 : 1);
        }
      };
      document.addEventListener(
        "keydown",
        (event) => {
          if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey && event.code === "KeyW" && !event.repeat && !this.workspace && !this.confirm.open) {
            event.preventDefault();
            if (this.dialog.open) this.dialog.close();
            else this.open();
          }
        },
        { signal }
      );
      document.addEventListener(
        "visibilitychange",
        () => {
          this.live();
          this.schedule();
        },
        { signal }
      );
    }
    bindImport() {
      const input = find(this.root, "#files", HTMLInputElement);
      find(this.root, "#import").onclick = () => {
        input.click();
      };
      input.onchange = () => {
        if (input.files) void this.importFiles([...input.files]);
        input.value = "";
      };
      this.dialog.ondragover = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (this.workspace) return;
        if (event.dataTransfer?.types.includes("Files")) this.dialog.classList.add("drag");
      };
      this.dialog.ondragleave = (event) => {
        if (!(event.relatedTarget instanceof Node) || !this.dialog.contains(event.relatedTarget))
          this.dialog.classList.remove("drag");
      };
      this.dialog.ondrop = (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.dialog.classList.remove("drag");
        if (!this.workspace && event.dataTransfer) void this.importFiles([...event.dataTransfer.files]);
      };
    }
    async importFiles(files) {
      if (!this.db) {
        this.notify("本地存储暂不可用", "error");
        return;
      }
      if (!files.length || this.isBusy) return;
      const button2 = find(this.root, "#import", HTMLButtonElement);
      this.isBusy = true;
      button2.disabled = true;
      this.notify("正在导入 " + String(files.length) + " 个文件…", "info");
      const signal = this.lifetime.signal;
      const added = [];
      let reason = "";
      try {
        for (const file of files) {
          if (signal.aborted) return;
          try {
            const entry = await inspect(file, signal);
            if (this.lifetime.signal.aborted) return;
            await updateLibrary(this.db, entry, file);
            added.push(entry);
          } catch (error) {
            reason = error instanceof DOMException && error.name === "QuotaExceededError" ? "本地存储空间不足" : error instanceof Error ? error.message : "格式不受支持";
          }
        }
        if (signal.aborted) return;
        const first = added[0];
        if (first) {
          this.items = [...added, ...this.items];
          this.search().value = "";
          this.tab = "local";
          this.render();
          find(this.root, ".scroll").scrollTop = 0;
          await this.select(first);
        }
        const failed = files.length - added.length;
        this.notify(
          "已导入 " + String(added.length) + " 个文件" + (failed ? "，跳过 " + String(failed) + " 个文件。" + reason : ""),
          added.length ? failed ? "info" : "success" : "error"
        );
      } finally {
        this.isBusy = false;
        button2.disabled = false;
      }
    }
    open() {
      if (this.dialog.open) return;
      this.dialog.showModal();
      this.live();
      this.schedule();
      if (this.warning) this.notify(this.warning, "info");
      void this.fetchPresets().then(() => {
        if (this.disposed || !this.dialog.open) return;
        if (this.hasActivePreset()) void this.pollPresets();
        const current = this.current();
        if (this.prefs.isEnabled && !this.pending && this.ready(current) && this.wall.element.dataset.current !== current.id)
          void this.select(current);
      }).catch(() => void 0);
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      this.revision++;
      this.workspace?.abort();
      this.lifetime.abort();
      this.video();
      this.hover.clear();
      this.feature.clear();
      this.wall.element.remove();
      this.host.remove();
      clearTimeout(this.timer);
      clearTimeout(this.toast);
      this.db?.close();
    }
  };

  // src/index.ts
  function Launcher({ wide, openGallery }) {
    const create = hostReact.createElement;
    return create(
      "button",
      {
        type: "button",
        className: "whale-gallery-launch",
        "data-wide": String(wide),
        title: "鲸屿壁纸 · Alt + Shift + W",
        "aria-label": "鲸屿壁纸",
        onClick: openGallery
      },
      create("img", {
        className: "whale-gallery-mark",
        src: resolveAsset("whale-logo.png"),
        alt: "",
        "aria-hidden": true
      }),
      wide ? "鲸屿壁纸" : null
    );
  }
  var inject = ["slots"];
  var cleanupKey = "__dshWhaleGalleryCleanup";
  function cleanupStale() {
    for (const wall of Array.from(document.querySelectorAll(".whale-gallery-wall"))) {
      wall.removeAttribute("data-current");
      wall.removeAttribute("data-full");
      wall.className = "wg-retired";
      wall.hidden = true;
      wall.style.display = "none";
      wall.replaceChildren();
      wall.remove();
    }
    for (const host of Array.from(document.querySelectorAll("#whale-gallery"))) host.remove();
    for (const style of Array.from(document.head.querySelectorAll("style")))
      if (isGalleryStyle(style)) style.remove();
    const token = document.body.style.getPropertyValue("--dsw-specific-sidebar-fill").replace(/\s+/g, "");
    if (token === "rgba(9,16,28,0.62)" || token === "rgba(248,249,252,0.66)")
      document.body.style.removeProperty("--dsw-specific-sidebar-fill");
  }
  function isGalleryStyle(style) {
    if (style.dataset.wg === "host" || style.dataset.wg === "appearance") return true;
    if (style.textContent.includes(".whale-gallery-launch")) return true;
    const sheet = style.sheet;
    if (!sheet) return false;
    try {
      return Array.from(sheet.cssRules).some((rule) => rule.cssText.includes("body:has(#whale-gallery)"));
    } catch {
      return false;
    }
  }
  function apply(ctx) {
    const previous = Reflect.get(window, cleanupKey);
    if (typeof previous === "function") {
      try {
        Reflect.apply(previous, void 0, []);
      } catch {
      }
      Reflect.deleteProperty(window, cleanupKey);
    }
    cleanupStale();
    const style = document.createElement("style");
    style.dataset.wg = "host";
    style.textContent = host_default + stars_default;
    document.head.append(style);
    const gallery = new Gallery();
    const cleanup = () => {
      gallery.dispose();
      style.remove();
    };
    Reflect.set(window, cleanupKey, cleanup);
    const name = "sidebar.footer.action";
    ctx.slots.inject(
      name,
      () => ctx.slots.register(
        {
          name,
          id: "whale-gallery",
          inject: () => ({
            openGallery: () => {
              gallery.open();
            }
          })
        },
        Launcher
      )
    );
    ctx.on("dispose", () => {
      const active = Reflect.get(window, cleanupKey);
      if (active === cleanup) Reflect.deleteProperty(window, cleanupKey);
      cleanup();
    });
  }
  return __toCommonJS(index_exports);
})();
return whaleGallery;}});

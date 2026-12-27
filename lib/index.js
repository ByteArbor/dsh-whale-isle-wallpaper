// src/server/index.ts
import { realpath as realpath3 } from "node:fs/promises";
import { basename, dirname as dirname2 } from "node:path";
import { fileURLToPath } from "node:url";

// src/server/media.ts
import { open, stat, realpath } from "node:fs/promises";
import { resolve, extname, relative, isAbsolute, sep } from "node:path";
import { pipeline } from "node:stream/promises";
var mime = {
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".gif": "image/gif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif"
};
function inside(parent, path) {
  const part = relative(parent, path);
  return !!part && !isAbsolute(part) && part !== ".." && !part.startsWith(".." + sep);
}
async function asset(folder, entry, isPackage = false) {
  if (typeof entry !== "string" || !entry || isAbsolute(entry) || entry.includes(":") || entry.includes("\0"))
    return;
  const ext = extname(entry).toLowerCase();
  if (isPackage ? ext !== ".pkg" : !mime[ext]) return;
  const path = resolve(folder, entry);
  if (!inside(folder, path)) return;
  const actual = await realpath(path);
  if (!inside(folder, actual) || extname(actual).toLowerCase() !== ext) return;
  const info = await stat(actual);
  if (info.isFile() && info.size) return { path: actual, folder, ext, size: info.size, start: 0 };
  return void 0;
}
async function stream(req, res, entry) {
  const type = entry && mime[entry.ext];
  if (!entry || !type || await realpath(entry.path) !== entry.path || !inside(entry.folder, entry.path)) {
    res.writeHead(404).end();
    return;
  }
  const { size, start } = entry;
  let from = 0, to = size - 1;
  if (req.headers.range) {
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
    if (!range || !range[1] && !range[2]) {
      res.writeHead(416).end();
      return;
    }
    from = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
    if (range[1] && range[2]) to = Math.min(to, Number(range[2]));
    if (from > to || !Number.isSafeInteger(from) || !Number.isSafeInteger(to)) {
      res.writeHead(416).end();
      return;
    }
    res.statusCode = 206;
    res.setHeader("Content-Range", `bytes ${String(from)}-${String(to)}/${String(size)}`);
  }
  res.setHeader("Content-Type", type);
  res.setHeader("Content-Length", to - from + 1);
  res.setHeader("Accept-Ranges", "bytes");
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  const handle = await open(entry.path, "r");
  try {
    await pipeline(handle.createReadStream({ start: start + from, end: start + to, autoClose: false }), res);
  } finally {
    await handle.close();
  }
}

// src/server/system.ts
import { promisify } from "node:util";
import { execFile } from "node:child_process";
import { join } from "node:path";
var run = promisify(execFile);
var proxyCache;
var lastProxyCheck = 0;
var fontCache;
var lastFontRead = 0;
var pendingFonts;
function bypassesProxy(hostname, override) {
  for (const raw2 of (override ?? "").split(";")) {
    const pattern = raw2.trim().toLowerCase();
    if (!pattern) continue;
    if (pattern === "<local>") {
      if (!hostname.includes(".")) return true;
      continue;
    }
    const source = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replaceAll("*", ".*");
    if (new RegExp("^" + source + "$").test(hostname)) return true;
  }
  return false;
}
function proxyAddress(server, url) {
  let value = server.trim();
  if (!value) return void 0;
  if (value.includes("=")) {
    const entries = /* @__PURE__ */ new Map();
    for (const part of value.split(";")) {
      const at = part.indexOf("=");
      if (at > 0) entries.set(part.slice(0, at).trim().toLowerCase(), part.slice(at + 1).trim());
    }
    value = entries.get(new URL(url).protocol.slice(0, -1)) ?? "";
    if (!value) return void 0;
  }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) value = "http://" + value;
  return value;
}
async function windowsProxy() {
  const now = Date.now();
  if (now - lastProxyCheck < 5e3) return proxyCache;
  let value;
  try {
    const { stdout } = await run(
      join(process.env.SystemRoot || "C:\\Windows", "System32", "reg.exe"),
      ["query", "HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Internet Settings"],
      { windowsHide: true, timeout: 4e3 }
    );
    if (/ProxyEnable\s+REG_DWORD\s+0x1\b/i.test(stdout)) {
      const server = /ProxyServer\s+REG_SZ\s+([^\r\n]+)/i.exec(stdout)?.[1]?.trim();
      const override = /ProxyOverride\s+REG_SZ\s+([^\r\n]+)/i.exec(stdout)?.[1]?.trim();
      if (server) value = { server, override };
    }
  } catch {
  }
  lastProxyCheck = now;
  proxyCache = value;
  return value;
}
async function mediaProxy(url) {
  const hostname = new URL(url).hostname.toLowerCase();
  if (hostname === "localhost" || hostname === "::1" || hostname === "[::1]" || hostname.startsWith("127."))
    return void 0;
  const explicit = process.env.DSH_WHALE_MEDIA_PROXY;
  if (explicit) return explicit;
  if (process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy || process.env.ALL_PROXY || process.env.all_proxy)
    return void 0;
  if (process.platform !== "win32") return void 0;
  const settings = await windowsProxy();
  if (!settings || bypassesProxy(hostname, settings.override)) return void 0;
  return proxyAddress(settings.server, url);
}
async function listFonts() {
  let raw2 = [];
  try {
    if (process.platform === "win32") {
      const script = [
        "Add-Type -AssemblyName System.Drawing",
        "$collection = New-Object System.Drawing.Text.InstalledFontCollection",
        "$collection.Families | ForEach-Object { $_.Name; $_.GetName(1033) } | Sort-Object -Unique"
      ].join("; ");
      const { stdout } = await run(
        join(
          process.env.SystemRoot || "C:\\Windows",
          "System32",
          "WindowsPowerShell",
          "v1.0",
          "powershell.exe"
        ),
        ["-NoProfile", "-NonInteractive", "-Command", script],
        { windowsHide: true, timeout: 15e3, maxBuffer: 4 * 1024 * 1024 }
      );
      raw2 = stdout.split(/\r?\n/);
    } else if (process.platform === "linux") {
      const { stdout } = await run("fc-list", [":", "family"], {
        timeout: 8e3,
        maxBuffer: 4 * 1024 * 1024
      });
      raw2 = stdout.split(/\r?\n/).flatMap((line) => line.split(","));
    }
  } catch {
  }
  const seen = /* @__PURE__ */ new Set();
  const fonts = [];
  for (const entry of raw2) {
    const name2 = entry.trim().slice(0, 80);
    const key = name2.toLowerCase();
    if (!name2 || seen.has(key)) continue;
    seen.add(key);
    fonts.push(name2);
  }
  return fonts.sort((left, right) => left.localeCompare(right, "zh-CN")).slice(0, 600);
}
async function installedFonts() {
  if (fontCache && Date.now() - lastFontRead < 60 * 60 * 1e3) return fontCache;
  if (pendingFonts) return pendingFonts;
  pendingFonts = listFonts();
  try {
    fontCache = await pendingFonts;
    lastFontRead = Date.now();
    return fontCache;
  } finally {
    pendingFonts = void 0;
  }
}

// src/server/steam.ts
import { promisify as promisify2 } from "node:util";
import { execFile as execFile2 } from "node:child_process";
import { createHash } from "node:crypto";
import { open as open2, readFile, stat as stat2, realpath as realpath2, readdir } from "node:fs/promises";
import { join as join2, resolve as resolve2 } from "node:path";

// src/record.ts
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

// src/server/steam.ts
var run2 = promisify2(execFile2);
async function libraries() {
  const steam = /* @__PURE__ */ new Set();
  if (process.platform !== "win32") return steam;
  try {
    const { stdout } = await run2(
      join2(process.env.SystemRoot || "C:\\Windows", "System32", "reg.exe"),
      ["query", "HKCU\\Software\\Valve\\Steam", "/v", "SteamPath"],
      { windowsHide: true, timeout: 4e3 }
    );
    const value = stdout.match(/REG_SZ\s+([a-z]:[^\r\n]+)/i)?.[1];
    if (value) steam.add(resolve2(value.trim()));
  } catch {
  }
  for (const folder of [process.env["ProgramFiles(x86)"], process.env.ProgramFiles])
    if (folder) steam.add(join2(folder, "Steam"));
  for (const root of [...steam]) {
    const vdf = await readFile(join2(root, "steamapps/libraryfolders.vdf"), "utf8").catch(() => "");
    for (const match of vdf.matchAll(/"path"\s+"([A-Za-z]:[\\/][^"]+)"/gi))
      if (match[1]) steam.add(resolve2(match[1].replaceAll("\\\\", "\\")));
  }
  return steam;
}
async function smallJson(path, limit = 2e6) {
  const info = await stat2(path);
  if (!info.isFile() || info.size > limit) return {};
  const data = JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/, ""));
  return isRecord(data) ? data : {};
}
async function embedded(folder) {
  const pkg = await asset(folder, "scene.pkg", true);
  if (!pkg) return;
  const handle = await open2(pkg.path, "r");
  try {
    const buffer = Buffer.alloc(Math.min(pkg.size, 512 * 1024));
    const { bytesRead } = await handle.read(buffer, 0, buffer.length, 0);
    if (buffer.readUInt32LE() !== 8 || !/^PKGV\d{4}$/.test(buffer.toString("ascii", 4, 12))) return;
    const count = buffer.readUInt32LE(12);
    let pos = 16;
    let best;
    for (let i = 0; i < count; i++) {
      const length = buffer.readUInt32LE(pos);
      pos += 4;
      if (length > 2048 || pos + length + 8 > bytesRead) return;
      const file = buffer.toString("utf8", pos, pos + length);
      pos += length;
      const offset = buffer.readUInt32LE(pos), size = buffer.readUInt32LE(pos + 4);
      pos += 8;
      if (/\.mp4$/i.test(file) && size > (best?.size ?? 16)) best = { offset, size };
    }
    if (!best || best.offset + pos + best.size > pkg.size) return;
    const head = Buffer.alloc(12);
    const start = pos + best.offset;
    await handle.read(head, 0, 12, start);
    if (head.toString("ascii", 4, 8) === "ftyp") return { ...pkg, ext: ".mp4", start, size: best.size };
    return void 0;
  } finally {
    await handle.close();
  }
}
function color(value) {
  if (typeof value !== "string") return "";
  if (/^#[\da-f]{6}$/i.test(value)) return value;
  const channels = value.trim().split(/\s+/).map(Number);
  if (channels.length !== 3 || channels.some((n) => !Number.isFinite(n) || n < 0 || n > 1)) return "";
  return "#" + channels.map(
    (n) => Math.round(n * 255).toString(16).padStart(2, "0")
  ).join("");
}
var hash = (path) => createHash("sha256").update(path.toLowerCase()).digest("hex").slice(0, 32);
function projectKind(media, hasSource, type) {
  if (!hasSource) return media.ext === ".gif" ? "动态封面" : "工程封面";
  if (!mime[media.ext]?.startsWith("video")) return "图片";
  return type === "scene" ? "内嵌视频" : "视频";
}
function projectColor(general) {
  if (!isRecord(general)) return "";
  const properties = general.properties;
  const scheme = isRecord(properties) ? properties.schemecolor : void 0;
  return isRecord(scheme) && color(scheme.value) || color(general.schemecolor);
}
async function project(root, dir, category, overrides, index) {
  const folder = await realpath2(join2(root, dir));
  if (!inside(root, folder) || await realpath2(join2(folder, "project.json")) !== join2(folder, "project.json"))
    return;
  const data = await smallJson(join2(folder, "project.json"));
  const type = typeof data.type === "string" ? data.type.toLowerCase() : "";
  if (type === "application") return;
  const preview = await asset(folder, data.preview || "preview.jpg").catch(() => null);
  let source = await asset(folder, data.file).catch(() => null);
  if (!source && type === "scene") source = await embedded(folder).catch(() => null);
  const media = source || preview;
  if (!media) return;
  const scheme = overrides.get(folder.toLowerCase()) || projectColor(data.general);
  const id = hash(folder);
  const kind = projectKind(media, !!source, type);
  index.set(id, {
    media,
    preview,
    row: {
      id,
      title: typeof data.title === "string" ? data.title.slice(0, 150) : dir,
      kind,
      category,
      scheme,
      hasPreview: !!preview,
      ext: media.ext,
      bytes: media.size
    }
  });
}
async function readOverrides(engine, overrides) {
  const config = await smallJson(join2(engine, "config.json"), 32e6).catch(() => ({}));
  for (const user of Object.values(config)) {
    if (!isRecord(user) || !isRecord(user.wproperties)) continue;
    for (const [key, value] of Object.entries(user.wproperties)) {
      if (!isRecord(value)) continue;
      const monitor = value.Monitor0 ?? Object.values(value)[0];
      const path = resolve2(key, "..").toLowerCase();
      overrides.set(path, isRecord(monitor) ? color(monitor.schemecolor) : "");
    }
  }
}
async function scan(roots) {
  const index = /* @__PURE__ */ new Map();
  const overrides = /* @__PURE__ */ new Map();
  const dirs = /* @__PURE__ */ new Map();
  for (const root of roots) {
    const apps = join2(root, "steamapps");
    const engine = join2(apps, "common/wallpaper_engine");
    await readOverrides(engine, overrides);
    dirs.set(join2(apps, "workshop/content/431960"), "创意工坊");
    dirs.set(join2(engine, "projects/myprojects"), "我的项目");
    dirs.set(join2(engine, "projects/defaultprojects"), "内置项目");
  }
  for (const [directory, category] of dirs) {
    const root = await realpath2(directory).catch(() => null);
    if (!root) continue;
    const children = await readdir(root, { withFileTypes: true }).catch(() => []);
    const names = children.filter((e) => e.isDirectory() && !e.isSymbolicLink()).map((e) => e.name);
    for (let i = 0; i < names.length; i += 8)
      await Promise.all(
        names.slice(i, i + 8).map((dir) => project(root, dir, category, overrides, index).catch(() => null))
      );
  }
  return index;
}

// src/server/catalog.ts
import { readFile as readFile3 } from "node:fs/promises";

// src/catalog/types.ts
var categories = [
  { key: "people", label: "人物" },
  { key: "anime", label: "二次元" },
  { key: "scenery", label: "风景" },
  { key: "animals", label: "动物" },
  { key: "minimal", label: "极简" }
];

// src/catalog/validate.ts
var maxCatalogBytes = 4 * 1024 * 1024;
var maxItems = 5e3;
var fields = /* @__PURE__ */ new Set([
  "id",
  "name",
  "category",
  "type",
  "width",
  "height",
  "downloads",
  "publishedAt",
  "thumbnail",
  "thumbnailBytes",
  "thumbnailSha256",
  "file",
  "bytes",
  "sha256",
  "release",
  "npm"
]);
function positive(value, max = Number.MAX_SAFE_INTEGER) {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0 && value <= max;
}
function digest(value) {
  return typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
}
function title(value) {
  return typeof value === "string" && value.length <= 100 && !!value.trim() && value === value.trim() && !/[<>\p{Cc}\p{Cf}]/u.test(value);
}
function publicationDate(value) {
  if (typeof value !== "string") return false;
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return false;
  const iso = new Date(time).toISOString();
  return value === iso || value === iso.slice(0, 10) || value === iso.replace(".000Z", "Z");
}
function validEntry(row) {
  if (!isRecord(row) || Object.keys(row).some((key) => !fields.has(key))) return false;
  const { id, name: name2, type, file, npm } = row;
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9-]{0,79}$/.test(id)) return false;
  if (/^(?:vista-|con$|prn$|aux$|nul$|com\d$|lpt\d$|constructor$|prototype$)/.test(id)) return false;
  if (!isRecord(name2) || Object.keys(name2).length !== 2 || !title(name2.zh) || !title(name2.en)) return false;
  if (!categories.some((category) => category.key === row.category)) return false;
  if (type !== "image" && type !== "video") return false;
  if (!positive(row.width, 32768) || !positive(row.height, 32768)) return false;
  if (row.downloads !== 0 && !positive(row.downloads)) return false;
  if (!publicationDate(row.publishedAt) || !positive(row.bytes, 2 ** 31) || !digest(row.sha256))
    return false;
  if (!positive(row.thumbnailBytes, 512 * 1024) || !digest(row.thumbnailSha256)) return false;
  if (row.thumbnail !== id + "-" + row.thumbnailSha256.slice(0, 12) + ".webp") return false;
  if (typeof file !== "string" || !file.startsWith(id + ".")) return false;
  const extension = file.slice(id.length + 1);
  if (type === "video" ? !/^(mp4|webm)$/.test(extension) : !/^(jpe?g|png|webp|avif|gif)$/.test(extension))
    return false;
  if (row.release !== void 0 && row.release !== true) return false;
  if (npm === void 0) return true;
  return type === "video" && isRecord(npm) && Object.keys(npm).length === 2 && npm.package === "dsh-whale-isle-wallpaper-media" && typeof npm.version === "string" && /^\d+\.\d+\.\d+$/.test(npm.version);
}
function validateEntries(rows) {
  if (rows.length > maxItems) throw new Error("Catalog too large");
  const ids = /* @__PURE__ */ new Set();
  const hashes = /* @__PURE__ */ new Set();
  const entries = [];
  for (const row of rows) {
    if (!validEntry(row)) throw new Error("Invalid wallpaper at index " + String(entries.length));
    if (ids.has(row.id) || hashes.has(row.sha256)) throw new Error("Duplicate wallpaper " + row.id);
    ids.add(row.id);
    hashes.add(row.sha256);
    entries.push(row);
  }
  return entries;
}
function parseCatalog(value) {
  if (!isRecord(value) || Object.keys(value).length !== 3 || value.schemaVersion !== 1 || typeof value.revision !== "number" || !positive(value.revision) || !Array.isArray(value.wallpapers) || !value.wallpapers.length)
    throw new Error("Invalid or unsupported catalog");
  return { schemaVersion: 1, revision: value.revision, wallpapers: validateEntries(value.wallpapers) };
}
function checkSources(rows, known) {
  const existing = new Map(known.map((entry) => [entry.id, entry]));
  for (const row of rows) {
    const old = existing.get(row.id);
    if (!old) {
      if (row.npm || row.type === "image" && !row.release) throw new Error("Invalid media source");
      continue;
    }
    if (row.file !== old.file || row.sha256 !== old.sha256 || row.bytes !== old.bytes || row.release !== old.release || row.npm?.package !== old.npm?.package || row.npm?.version !== old.npm?.version)
      throw new Error("Changed media for " + row.id);
  }
}
function parseSnapshot(value, bundled) {
  if (!isRecord(value) || !Array.isArray(value.archived)) throw new Error("Invalid snapshot");
  const catalog = parseCatalog(value.catalog);
  const archived = value.archived;
  const all = validateEntries([...catalog.wallpapers, ...archived]);
  checkSources(all, bundled.wallpapers);
  if (catalog.revision < bundled.revision) throw new Error("Stale catalog");
  return { catalog, archived: all.slice(catalog.wallpapers.length) };
}
function updateSnapshot(current2, catalog) {
  const known = [...current2.catalog.wallpapers, ...current2.archived];
  checkSources(catalog.wallpapers, known);
  if (catalog.revision < current2.catalog.revision) throw new Error("Stale catalog");
  if (catalog.revision === current2.catalog.revision) {
    if (JSON.stringify(catalog) !== JSON.stringify(current2.catalog)) throw new Error("Conflicting revision");
    return current2;
  }
  const ids = new Set(catalog.wallpapers.map((entry) => entry.id));
  const archived = known.filter((entry) => !ids.has(entry.id));
  validateEntries([...catalog.wallpapers, ...archived]);
  return { catalog, archived };
}

// src/server/catalog-network.ts
import { execFile as execFile3 } from "node:child_process";
import { promisify as promisify3 } from "node:util";
var run3 = promisify3(execFile3);
var raw = "https://raw.githubusercontent.com/ByteArbor/dsh-whale-isle-wallpaper/catalog/v1/";
var cdn = "https://cdn.jsdelivr.net/gh/ByteArbor/dsh-whale-isle-wallpaper@catalog/v1/";
function catalogUrls(path) {
  const configured = process.env.DSH_WHALE_CATALOG_BASE?.trim();
  const defaults = path === "catalog.json" ? [raw, cdn] : [cdn, raw];
  const bases = configured ? configured.split(",") : defaults;
  return bases.map((base) => new URL(path, base.trim().replace(/\/?$/, "/")).href);
}
async function fetchBytes(url, limit) {
  const proxy = await mediaProxy(url);
  const args = [
    "-q",
    "-fsSL",
    "--proto",
    "=http,https",
    "--connect-timeout",
    "5",
    "--max-time",
    "12",
    "--max-filesize",
    String(limit),
    "-A",
    "dsh-whale-isle-wallpaper"
  ];
  if (proxy) args.push("--proxy", proxy);
  if (process.platform === "win32") args.push("--ssl-revoke-best-effort");
  args.push(url);
  const result = await run3(process.platform === "win32" ? "curl.exe" : "curl", args, {
    windowsHide: true,
    timeout: 15e3,
    maxBuffer: limit,
    encoding: "buffer"
  });
  return result.stdout;
}

// src/server/catalog-cache.ts
import { createHash as createHash2, randomUUID } from "node:crypto";
import { mkdir, readFile as readFile2, rename, rm, stat as stat3, writeFile } from "node:fs/promises";
import { dirname, join as join4 } from "node:path";

// src/server/paths.ts
import { homedir } from "node:os";
import { join as join3 } from "node:path";
function presetRoot() {
  const home = process.env.DSH_HOME?.trim() || join3(homedir(), ".dsh");
  return process.env.DSH_WHALE_PRESET_DIR?.trim() || join3(home, "data", "dsh-whale-isle-wallpaper", "presets");
}
function catalogRoot() {
  return process.env.DSH_WHALE_CATALOG_DIR?.trim() || join3(presetRoot(), "..", "catalog");
}

// src/server/catalog-cache.ts
function sha256(bytes) {
  return createHash2("sha256").update(bytes).digest("hex");
}
async function atomicWrite(path, data) {
  await mkdir(dirname(path), { recursive: true });
  const temp = path + "." + randomUUID() + ".tmp";
  try {
    await writeFile(temp, data, { flag: "wx" });
    await rename(temp, path);
  } finally {
    await rm(temp, { force: true }).catch(() => void 0);
  }
}
async function loadSnapshot(bundled) {
  for (const name2 of ["current.json", "previous.json"]) {
    try {
      const path = join4(catalogRoot(), name2);
      if ((await stat3(path)).size > maxCatalogBytes * 2) continue;
      const value = JSON.parse(await readFile2(path, "utf8"));
      if (!isRecord(value) || value.digest !== sha256(JSON.stringify(value.snapshot))) continue;
      return parseSnapshot(value.snapshot, bundled);
    } catch {
    }
  }
  return { catalog: bundled, archived: [] };
}
function serialize(snapshot) {
  return JSON.stringify({ snapshot, digest: sha256(JSON.stringify(snapshot)) });
}
async function saveSnapshot(current2, next) {
  const root = catalogRoot();
  await atomicWrite(join4(root, "previous.json"), serialize(current2));
  await atomicWrite(join4(root, "current.json"), serialize(next));
}
async function recentlyChecked() {
  try {
    const checked = await stat3(join4(catalogRoot(), "checked"));
    const age = Date.now() - checked.mtimeMs;
    return age >= 0 && age < 24 * 60 * 60 * 1e3;
  } catch {
    return false;
  }
}
async function markChecked() {
  await atomicWrite(join4(catalogRoot(), "checked"), String(Date.now())).catch(() => void 0);
}

// src/server/catalog.ts
var current;
var refreshing;
async function initialSnapshot() {
  const bytes = await readFile3(new URL("./catalog.json", import.meta.url), "utf8");
  return loadSnapshot(parseCatalog(JSON.parse(bytes)));
}
function localCatalog() {
  current ??= initialSnapshot();
  return current;
}
async function refresh() {
  const before = await localCatalog();
  for (const url of catalogUrls("catalog.json")) {
    let next;
    try {
      const bytes = await fetchBytes(url, maxCatalogBytes);
      next = updateSnapshot(before, parseCatalog(JSON.parse(bytes.toString("utf8"))));
    } catch {
      continue;
    }
    if (next !== before) {
      await saveSnapshot(before, next);
      current = Promise.resolve(next);
    }
    await markChecked();
    return next;
  }
  await markChecked();
  throw new Error("Catalog unavailable");
}
async function refreshCatalog(automatic) {
  if (automatic && await recentlyChecked()) return localCatalog();
  if (refreshing) return refreshing;
  refreshing = refresh();
  try {
    return await refreshing;
  } finally {
    refreshing = void 0;
  }
}

// src/server/thumbnails.ts
import { readFile as readFile4 } from "node:fs/promises";
import { join as join5 } from "node:path";
var pending = /* @__PURE__ */ new Map();
function valid(data, row) {
  return data.length === row.thumbnailBytes && data.toString("ascii", 0, 4) === "RIFF" && data.toString("ascii", 8, 12) === "WEBP" && data.readUInt32LE(4) === data.length - 8 && sha256(data) === row.thumbnailSha256;
}
async function readThumbnail(row) {
  const path = join5(catalogRoot(), "thumbnails", row.thumbnail);
  const cached = await readFile4(path).catch(() => void 0);
  if (cached && valid(cached, row)) return cached;
  for (const url of catalogUrls("thumbnails/" + row.thumbnail)) {
    try {
      const bytes = await fetchBytes(url, row.thumbnailBytes);
      if (!valid(bytes, row)) continue;
      await atomicWrite(path, bytes);
      return bytes;
    } catch {
      continue;
    }
  }
  throw new Error("Thumbnail unavailable");
}
async function getThumbnail(id, version) {
  const snapshot = await localCatalog();
  const row = snapshot.catalog.wallpapers.find((item) => item.id === id) ?? snapshot.archived.find((item) => item.id === id);
  if (!row || version && version !== row.thumbnailSha256) throw new Error("Unknown thumbnail");
  const request = pending.get(row.thumbnail);
  if (request) return request;
  const started = readThumbnail(row);
  pending.set(row.thumbnail, started);
  try {
    return await started;
  } finally {
    pending.delete(row.thumbnail);
  }
}

// src/server/manifest.ts
import { readFile as readFile5 } from "node:fs/promises";
var loaded;
var manifest = /* @__PURE__ */ new Map();
async function loadManifest() {
  const data = JSON.parse(await readFile5(new URL("./preset-meta.json", import.meta.url), "utf8"));
  if (!isRecord(data)) throw new Error("Invalid preset manifest");
  const presets = /* @__PURE__ */ new Map();
  for (const [id, entry] of Object.entries(data)) {
    if (!isRecord(entry) || typeof entry.file !== "string" || !/^[a-z0-9_-]+\.(mp4|webm|gif|jpe?g|png|webp|avif)$/i.test(entry.file))
      continue;
    const preset = {
      file: entry.file,
      isVideo: entry.isVideo === true,
      bytes: typeof entry.bytes === "number" && Number.isSafeInteger(entry.bytes) && entry.bytes > 0 ? entry.bytes : 0,
      sha256: typeof entry.sha256 === "string" ? entry.sha256 : "",
      release: entry.release === true
    };
    const npm = entry.npm;
    if (isRecord(npm) && typeof npm.package === "string" && typeof npm.version === "string") {
      preset.npm = { package: npm.package, version: npm.version };
    }
    presets.set(id, preset);
  }
  return presets;
}
async function presetMeta() {
  let snapshot;
  try {
    snapshot = await localCatalog();
  } catch (error) {
    if (isRecord(error) && error.code === "ENOENT") return loadManifest();
    throw error;
  }
  if (loaded === snapshot) return manifest;
  const next = /* @__PURE__ */ new Map();
  const archived = new Set(snapshot.archived.map((row) => row.id));
  for (const row of [...snapshot.catalog.wallpapers, ...snapshot.archived]) {
    const entry = {
      file: row.file,
      isVideo: row.type === "video",
      bytes: row.bytes,
      sha256: row.sha256,
      release: row.release === true,
      archived: archived.has(row.id)
    };
    if (row.npm) entry.npm = row.npm;
    next.set(row.id, entry);
  }
  loaded = snapshot;
  manifest = next;
  return next;
}

// src/server/presets.ts
import { mkdir as mkdir2, readdir as readdir2, rm as rm3 } from "node:fs/promises";
import { join as join6 } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

// src/server/sources.ts
var releaseBase = "https://github.com/ByteArbor/dsh-whale-isle-wallpaper/releases/download/media-v1/";
var mediaBase = (process.env.DSH_WHALE_MEDIA_BASE || releaseBase).replace(/\/?$/, "/");
var staticCommit = "0b7e5877f0ad3a6d21973c57d832afcdd881be1ad0a81f16231a3ce82c09c023";
var rawStaticBase = `https://raw.githubusercontent.com/ByteArbor/dsh-whale-isle-wallpaper/${staticCommit}/art/`;
var jsdelivrBase = `https://cdn.jsdelivr.net/gh/ByteArbor/dsh-whale-isle-wallpaper@${staticCommit}/art/`;
var staticBase = (process.env.DSH_WHALE_STATIC_BASE || rawStaticBase).replace(/\/?$/, "/");
var bundledMirrors = ["https://gh-proxy.com/", "https://ghfast.top/"];
function mirrorPrefixes(raw2) {
  if (raw2 === void 0) return void 0;
  const value = raw2.trim();
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return [];
  return value.split(/[,\s]+/).map((part) => part.trim()).filter(Boolean).map((part) => part.replace(/\/?$/, "/"));
}
function npmMediaBase() {
  const raw2 = process.env.DSH_WHALE_MEDIA_NPM_BASE;
  if (raw2 === void 0) return "https://registry.npmmirror.com/";
  const value = raw2.trim();
  if (!value || /^(?:off|none|0|false)$/i.test(value)) return "";
  return value.replace(/\/?$/, "/");
}
function npmPresetURL(meta) {
  const npm = meta.npm;
  const base = npmMediaBase();
  if (!base || !npm || !/^[a-z0-9][a-z0-9._-]*$/.test(npm.package) || !/^[0-9][0-9a-z.+-]*$/i.test(npm.version))
    return "";
  return base + npm.package + "/-/" + npm.package + "-" + npm.version + ".tgz";
}
var history = /* @__PURE__ */ new Map();
var sixHours = 6 * 60 * 60 * 1e3;
function sourceKey(source, meta) {
  const region = process.env.DSH_WHALE_MEDIA_REGION ?? "";
  const group = meta.npm && npmPresetURL(meta) ? "legacy-video" : "direct";
  const url = new URL(source.url);
  const mirror = url.pathname.split("/http")[0];
  const host = url.pathname.includes("/http") ? url.origin + (mirror ?? "") : url.origin;
  return [region, group, source.kind, host].join(":");
}
function recordSource(source, meta, success) {
  const now = Date.now();
  history.set(sourceKey(source, meta), {
    lastSuccess: success ? now : 0,
    retryAfter: success ? 0 : now + 6e4
  });
}
function priority(source, meta) {
  const stats = history.get(sourceKey(source, meta));
  if (!stats) return 0;
  if (stats.retryAfter > Date.now()) return -1;
  return Date.now() - stats.lastSuccess < sixHours ? 1 : 0;
}
function presetSources(meta) {
  const base = meta.isVideo || meta.release && !process.env.DSH_WHALE_STATIC_BASE?.trim() ? mediaBase : staticBase;
  const primary = new URL(meta.file, base).href;
  const sources = [];
  const npm = meta.isVideo ? npmPresetURL(meta) : "";
  const npmSource = npm ? { kind: "npm", url: npm } : void 0;
  const global = /^(global|intl|international|world)$/i.test(
    process.env.DSH_WHALE_MEDIA_REGION?.trim() ?? ""
  );
  if (npmSource && !global) sources.push(npmSource);
  sources.push({ kind: "file", url: primary });
  if (npmSource && !sources.includes(npmSource)) sources.push(npmSource);
  if (!meta.isVideo && base === rawStaticBase) {
    try {
      const candidate = new URL(meta.file, jsdelivrBase).href;
      if (!sources.some((source) => source.url === candidate))
        sources.push({ kind: "file", url: candidate });
    } catch {
    }
  }
  const configured = mirrorPrefixes(process.env.DSH_WHALE_MEDIA_MIRRORS);
  const prefixes = configured ?? (mediaBase === releaseBase ? bundledMirrors : []);
  for (const prefix of prefixes) {
    if (!/^https?:\/\//i.test(prefix)) continue;
    try {
      const candidate = new URL(prefix + primary).href;
      if (!sources.some((source) => source.url === candidate))
        sources.push({ kind: "file", url: candidate });
    } catch {
    }
  }
  return sources.sort((left, right) => priority(right, meta) - priority(left, meta));
}

// src/server/download.ts
import { spawn } from "node:child_process";
import { createHash as createHash3 } from "node:crypto";
import { createReadStream, createWriteStream } from "node:fs";
import { rename as rename2, rm as rm2, stat as stat4 } from "node:fs/promises";
import { pipeline as pipeline2 } from "node:stream/promises";
function interrupted(job) {
  return job.cancelled || job.pauseRequested;
}
async function partialSize(file) {
  try {
    return (await stat4(file)).size;
  } catch {
    return 0;
  }
}
async function removePartial(file) {
  await rm2(file, { force: true }).catch(() => {
  });
}
function hashFile(path) {
  return new Promise((resolveHash, reject) => {
    const hash2 = createHash3("sha256");
    const input = createReadStream(path);
    input.on("error", reject);
    input.on("data", (chunk) => {
      hash2.update(chunk);
    });
    input.on("end", () => {
      resolveHash(hash2.digest("hex"));
    });
  });
}
function attemptPresetDownload(job, url, part, offset, proxy) {
  return new Promise((resolve3) => {
    const args = [
      "-q",
      "--proto",
      "=http,https",
      "--max-filesize",
      String(job.bytes + (part.endsWith(".tgz.part") ? 1048576 : 0)),
      "-sS",
      "-L",
      "--suppress-connect-headers",
      "-A",
      "dsh-whale-isle-wallpaper",
      "--connect-timeout",
      "8",
      "--speed-limit",
      "2048",
      "--speed-time",
      "20",
      "--fail",
      "-o",
      part
    ];
    if (proxy) args.push("--proxy", proxy);
    if (process.platform === "win32") args.push("--ssl-no-revoke");
    if (offset > 0) args.push("-C", "-");
    args.push(url);
    let child;
    try {
      child = spawn(process.platform === "win32" ? "curl.exe" : "curl", args, {
        stdio: ["ignore", "ignore", "pipe"],
        windowsHide: true
      });
    } catch {
      resolve3(-1);
      return;
    }
    job.child = child;
    child.stderr.resume();
    let lastSize = offset;
    let lastTime = Date.now();
    const timer = setInterval(() => {
      void stat4(part).then(
        (info) => {
          if (job.child !== child) return;
          const now = Date.now();
          job.received = Math.min(info.size, job.bytes);
          job.speed = Math.max(0, Math.round((info.size - lastSize) * 1e3 / Math.max(1, now - lastTime)));
          lastSize = info.size;
          lastTime = now;
        },
        () => {
        }
      );
    }, 400);
    timer.unref();
    let settled = false;
    const settle = (code) => {
      if (settled) return;
      settled = true;
      clearInterval(timer);
      job.speed = 0;
      if (job.child === child) job.child = void 0;
      resolve3(code);
    };
    child.on("error", () => {
      settle(-1);
    });
    child.on("close", (code) => {
      settle(code ?? -1);
    });
  });
}
async function extractPresetArchive(archive, output, file) {
  let child;
  try {
    child = spawn(process.platform === "win32" ? "tar.exe" : "tar", ["-xOzf", archive, "package/" + file], {
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true
    });
  } catch {
    return false;
  }
  let failed = false;
  child.stderr.resume();
  const closed = new Promise((resolve3) => {
    child.once("error", () => {
      resolve3(-1);
    });
    child.once("close", (code2) => {
      resolve3(code2 ?? -1);
    });
  });
  try {
    await pipeline2(child.stdout, createWriteStream(output));
  } catch {
    failed = true;
    child.kill();
  }
  const code = await closed;
  if (failed || code !== 0 || !await stat4(output).then(
    (info) => info.isFile() && info.size > 0,
    () => false
  )) {
    await removePartial(output);
    return false;
  }
  return true;
}
async function verifyAndInstall(job, meta, target, archive) {
  const part = target + ".part";
  job.state = "verifying";
  job.received = meta.bytes;
  try {
    if (archive) {
      await removePartial(part);
      if (!await extractPresetArchive(archive, part, meta.file)) return "archive-unpack-failed";
    }
    if ((await stat4(part)).size !== meta.bytes || await hashFile(part) !== meta.sha256)
      return "checksum-failed";
    if (!job.cancelled) await rename2(part, target);
    return void 0;
  } catch {
    return "verify-failed";
  } finally {
    if (archive) await removePartial(archive);
  }
}
async function downloadSource(job, source, meta, target) {
  const isArchive = source.kind === "npm";
  const file = target + (isArchive ? ".tgz.part" : ".part");
  const proxy = await mediaProxy(source.url);
  for (let attempt = 0; attempt < 2; attempt++) {
    let offset = await partialSize(file);
    if (!isArchive && offset >= meta.bytes) {
      await removePartial(file);
      offset = 0;
    }
    if (interrupted(job)) return;
    job.state = "downloading";
    job.received = Math.min(offset, meta.bytes);
    const code = await attemptPresetDownload(job, source.url, file, offset, proxy);
    if (interrupted(job)) return;
    if (code === 0) {
      const error = await verifyAndInstall(job, meta, target, isArchive ? file : void 0);
      if (error) {
        await removePartial(target + ".part");
        job.received = 0;
      }
      return error;
    }
    if (code === 33 || code === 63) {
      await removePartial(file);
      if (offset && attempt === 0) continue;
      return code === 33 ? "server-range" : "checksum-failed";
    }
    if (![5, 6, 7, 18, 22, 28, 35, 52, 55, 56, 92].includes(code)) break;
  }
  return isArchive ? "npm-download-failed" : "download-failed";
}

// src/server/presets.ts
var jobs = /* @__PURE__ */ new Map();
var maxActive = 3;
var active = 0;
async function installedPreset(meta) {
  const entry = await asset(presetRoot(), meta.file).catch(() => void 0);
  return entry?.size === meta.bytes ? entry : void 0;
}
function makeTask(id, meta) {
  return {
    id,
    meta,
    target: join6(presetRoot(), meta.file),
    state: "queued",
    received: 0,
    bytes: meta.bytes,
    speed: 0,
    cancelled: false,
    pauseRequested: false
  };
}
async function restorePartial(id, meta) {
  const job = makeTask(id, meta);
  job.received = await received(job);
  if (job.received && !jobs.has(id)) {
    job.state = "paused";
    jobs.set(id, job);
  }
}
async function presetStatuses() {
  const files = new Set(await readdir2(presetRoot()).catch(() => []));
  const statuses = [];
  for (const [id, meta] of await presetMeta()) {
    const status = {
      id,
      isVideo: meta.isVideo,
      bytes: meta.bytes,
      installed: files.has(meta.file) && !!await installedPreset(meta),
      bundled: false
    };
    if (!jobs.has(id) && !status.installed && (files.has(meta.file + ".part") || files.has(meta.file + ".tgz.part"))) {
      await restorePartial(id, meta);
    }
    const job = jobs.get(id);
    if (job) {
      status.state = job.state;
      status.received = job.received;
      status.speed = job.speed;
      if (job.error) status.error = job.error;
    }
    statuses.push(status);
  }
  return statuses;
}
function stopInstalls() {
  for (const job of jobs.values()) {
    job.pauseRequested = true;
    job.child?.kill();
  }
  jobs.clear();
}
async function removePartials(target) {
  await removePartial(target + ".part");
  await removePartial(target + ".tgz.part");
}
async function received(job) {
  const direct = await partialSize(job.target + ".part");
  const archive = await partialSize(job.target + ".tgz.part");
  return Math.min(job.bytes, Math.max(direct, archive));
}
async function cancel(job) {
  if (job.state === "verifying" || job.state === "cancelling") return false;
  const waiting = job.state === "queued" || job.state === "paused" || job.state === "error";
  job.cancelled = true;
  job.state = "cancelling";
  job.child?.kill();
  if (waiting) {
    await removePartials(job.target);
    jobs.delete(job.id);
  }
  return true;
}
function pause(job) {
  if (job.state === "queued") {
    job.state = "paused";
    return true;
  }
  if (job.state !== "downloading") return false;
  job.pauseRequested = true;
  job.state = "pausing";
  job.child?.kill();
  return true;
}
async function runInstall(job) {
  let failure = "download-failed";
  try {
    await mkdir2(presetRoot(), { recursive: true });
    for (const source of presetSources(job.meta)) {
      if (interrupted(job)) break;
      const error = await downloadSource(job, source, job.meta, job.target);
      if (interrupted(job)) break;
      recordSource(source, job.meta, !error);
      if (!error) {
        failure = "";
        break;
      }
      failure = error;
    }
  } catch {
    failure = "install-failed";
  }
  if (jobs.get(job.id) !== job) return;
  job.received = await received(job);
  if (job.cancelled || !failure) {
    await removePartials(job.target);
    jobs.delete(job.id);
    return;
  }
  if (job.pauseRequested) {
    job.state = "paused";
    return;
  }
  job.state = "error";
  job.error = failure;
}
function startQueued() {
  for (const job of jobs.values()) {
    if (active >= maxActive) break;
    if (job.state !== "queued") continue;
    job.state = "downloading";
    active++;
    void runInstall(job).finally(() => {
      active--;
      startQueued();
    });
  }
}
async function startInstall(id, meta) {
  if (await installedPreset(meta)) return { status: 200, body: { installed: true } };
  if (!meta.bytes || !meta.sha256) return { status: 500, body: { error: "missing-manifest" } };
  const running = jobs.get(id);
  if (running && running.state !== "error" && running.state !== "paused")
    return { status: 200, body: { state: running.state, received: running.received } };
  if (meta.archived && !running) return { status: 410, body: { error: "archived" } };
  const job = makeTask(id, meta);
  job.received = running?.received ?? 0;
  jobs.delete(id);
  jobs.set(id, job);
  startQueued();
  return { status: 202, body: { state: job.state, received: job.received, bytes: job.bytes } };
}
async function removePreset(id, meta) {
  const job = jobs.get(id);
  if (job && job.state !== "error") return { status: 409, body: { error: "busy" } };
  jobs.delete(id);
  const target = join6(presetRoot(), meta.file);
  for (let attempt = 1; attempt <= 20; attempt++) {
    try {
      await rm3(target, { force: true });
      break;
    } catch {
      if (attempt === 20) return { status: 500, body: { error: "remove-failed" } };
      await delay(100);
    }
  }
  await removePartials(target);
  return { status: 200, body: { removed: true } };
}
async function presetAction(id, action, method) {
  const meta = (await presetMeta()).get(id);
  if (!meta) return { status: 404, body: { error: "not-found" } };
  if (action === "install" && method === "POST") return startInstall(id, meta);
  if (!action && method === "DELETE") return removePreset(id, meta);
  if (method === "POST") {
    const job = jobs.get(id);
    if (action === "cancel") return { status: 200, body: { cancelled: job ? await cancel(job) : false } };
    if (action === "pause") return { status: 200, body: { paused: job ? pause(job) : false } };
    if (action === "resume") {
      if (job?.state !== "paused") return { status: 409, body: { error: "not-paused" } };
      return startInstall(id, meta);
    }
  }
  return { status: 405, body: { error: "method-not-allowed" } };
}

// src/server/index.ts
var name = "whale-gallery";
var inject = ["webServer"];
function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}
function createHandler() {
  let cache;
  let pending2;
  async function refresh2() {
    if (pending2) return pending2;
    pending2 = libraries().then(scan);
    try {
      cache = await pending2;
      return cache;
    } finally {
      pending2 = void 0;
    }
  }
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    const method = req.method ?? "";
    const address = req.socket.remoteAddress ?? "";
    if (!["GET", "HEAD", "POST", "DELETE"].includes(method) || !["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(address) || req.headers["sec-fetch-site"] === "cross-site") {
      res.writeHead(403).end();
      return;
    }
    try {
      const url = new URL(req.url ?? "", "http://localhost");
      const path = url.pathname;
      if (method === "POST" && path === "/whale-gallery/catalog/refresh") {
        try {
          sendJson(res, 200, await refreshCatalog(url.searchParams.get("auto") === "1"));
        } catch {
          sendJson(res, 503, { error: "catalog-unavailable" });
        }
        return;
      }
      const action = /^\/whale-gallery\/presets\/([a-z0-9-]+)(?:\/(install|cancel|pause|resume))?$/.exec(
        path
      );
      if (action?.[1]) {
        const reply = await presetAction(action[1], action[2], method);
        sendJson(res, reply.status, reply.body);
        return;
      }
      if (method !== "GET" && method !== "HEAD") {
        res.writeHead(405).end();
        return;
      }
      const thumbnail = /^\/whale-gallery\/thumbnail\/([a-z0-9-]+)$/.exec(path)?.[1];
      if (thumbnail) {
        const version = url.searchParams.get("v");
        const bytes = await getThumbnail(thumbnail, version);
        if (version) res.setHeader("Cache-Control", "private, max-age=31536000, immutable");
        res.setHeader("Content-Type", "image/webp");
        res.setHeader("Content-Length", bytes.length);
        res.end(method === "HEAD" ? void 0 : bytes);
        return;
      }
      switch (path) {
        case "/whale-gallery/catalog":
          sendJson(res, 200, await localCatalog());
          return;
        case "/whale-gallery/presets":
          if (method !== "GET") {
            res.writeHead(405).end();
            return;
          }
          sendJson(res, 200, { presets: await presetStatuses() });
          return;
        case "/whale-gallery/fonts":
          sendJson(res, 200, { fonts: await installedFonts() });
          return;
        case "/whale-gallery/background.mp4": {
          const file = await realpath3(fileURLToPath(new URL("./assets/background.354974316418.mp4", import.meta.url)));
          await stream(req, res, await asset(dirname2(file), basename(file)));
          return;
        }
        case "/whale-gallery/inventory": {
          const data2 = await refresh2();
          sendJson(res, 200, { wallpapers: [...data2.values()].map((entry2) => entry2.row) });
          return;
        }
      }
      const preset = /^\/whale-gallery\/preset\/([a-z0-9-]+)$/.exec(path)?.[1];
      if (preset) {
        const meta = (await presetMeta()).get(preset);
        await stream(req, res, meta && await installedPreset(meta));
        return;
      }
      const match = /^\/whale-gallery\/(media|preview)\/([a-f0-9]{32})$/.exec(path);
      if (!match?.[2]) {
        res.writeHead(404).end();
        return;
      }
      const data = cache ?? await refresh2();
      const entry = data.get(match[2]);
      await stream(req, res, match[1] === "media" ? entry?.media : entry?.preview);
    } catch {
      if (!res.headersSent) res.writeHead(404).end();
      else res.destroy();
    }
  };
}
function apply(ctx) {
  ctx.effect(() => {
    const dispose = ctx.webServer.register({
      kind: "prefix",
      path: "/whale-gallery",
      auth: "required",
      handler: createHandler()
    });
    return () => {
      if (typeof dispose === "function") dispose();
      stopInstalls();
    };
  });
}
export {
  apply,
  bypassesProxy,
  inject,
  mirrorPrefixes,
  name,
  proxyAddress,
  scan
};

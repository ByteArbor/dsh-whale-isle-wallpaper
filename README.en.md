<p align="right"><a href="README.md">简体中文</a> · English</p>

<p align="center">
  <a href="https://github.com/ByteArbor/dsh-whale-isle-wallpaper">
    <img src="docs/media/banner-en.jpg" alt="Whale Isle Wallpaper for DeepSeek Harness" width="100%">
  </a>
</p>

<p align="center">
  <sub>A LIVING HORIZON FOR EVERY CONVERSATION</sub><br>
  <strong>Keep a piece of the sea beside every conversation.</strong>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-whale-isle-wallpaper"><img src="https://img.shields.io/npm/v/dsh-whale-isle-wallpaper?style=flat-square&label=npm&labelColor=071827&color=7ddcf5&logo=npm&logoColor=eaf7ff" alt="npm version"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-8ee5c4?style=flat-square&labelColor=071827" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/DeepSeek%20Harness-0.3.0--rc.4-8b96ff?style=flat-square&labelColor=071827" alt="DeepSeek Harness 0.3.0-rc.4">
  <a href="https://github.com/ByteArbor/dsh-whale-isle-wallpaper"><img src="https://img.shields.io/github/stars/ByteArbor/dsh-whale-isle-wallpaper?style=flat-square&label=stars&labelColor=071827&color=ffb38a&logo=github&logoColor=eaf7ff" alt="GitHub stars"></a>
</p>

<p align="center">
  <a href="#chapters">Three Chapters</a> ·
  <a href="#films">Films</a> ·
  <a href="#install">Install</a> ·
  <a href="#features">Feature Atlas</a> ·
  <a href="#shortcuts">Shortcuts</a> ·
  <a href="#data">Data</a> ·
  <a href="#development">Development</a>
</p>

<p align="center"><img src="docs/media/ornament-tide.svg" width="480" alt=""></p>

> **Whale Isle Wallpaper** is an appearance plugin for DeepSeek Harness that brings a wallpaper library, a live interface atelier, and a wallpaper studio into one quiet tide.  
> Change a single view for the day — or reshape the whole workspace until it feels like yours.

<p align="center"><sub>The interface is shown in Simplified Chinese; both films include bilingual captions.</sub></p>

<a id="chapters"></a>
## 01 · Three Chapters, Three Moods

<p align="center"><img src="docs/media/gallery.jpg" alt="Wallpaper Library: living wallpapers, on-demand install, and Wallpaper Engine sync" width="100%"></p>

<p align="center"><sub><strong>Chapter One · Wallpaper Library</strong> — Twenty built-in wallpapers; fourteen living wallpapers install on demand. Local imports, search, favorites, framing, and Wallpaper Engine sync all live in one window.</sub></p>

<p align="center"><img src="docs/media/theme.jpg" alt="Interface Atelier: single-element picking, material presets, and local fonts" width="100%"></p>

<p align="center"><sub><strong>Chapter Two · Interface Atelier</strong> — Shape exactly what you click. Select one element inside the mirrored DSH workbench and tune material, type, and light. Local fonts, search, and live preview stay in view.</sub></p>

<p align="center"><img src="docs/media/studio.jpg" alt="Wallpaper Studio: layers, templates, typography, and motion preview" width="100%"></p>

<p align="center"><sub><strong>Chapter Three · Wallpaper Studio</strong> — Twelve layer types, four layout templates, importable fonts, and five motion previews. Drag an idea onto the canvas, then export a PNG or save it straight as your wallpaper.</sub></p>

<a id="films"></a>
## 02 · Films

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/media/preview.mp4"><img src="docs/media/preview.webp" alt="Whale Isle product film · autoplay loop preview" width="100%"></a><br>
      <strong>Product Film · 00:25</strong><br>
      <sub>Autoplay loop preview · click to watch the compressed MP4 (about 1.9 MB)<br>From the wallpaper library to interface styling and the studio — a short film about changing the view. Bilingual captions · ambient score.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/media/operation.mp4"><img src="docs/media/operation.webp" alt="Whale Isle walkthrough · autoplay loop preview" width="100%"></a><br>
      <strong>Walkthrough · 00:29</strong><br>
      <sub>Autoplay loop preview · click to watch the compressed MP4 (about 1.7 MB)<br>Three steps: choose a wallpaper, pick one element, then design and apply a new view. Bilingual captions · ambient score.</sub>
    </td>
  </tr>
</table>

<p align="center"><a href="docs/media/preview.mp4">▶ Play the product film</a> · <a href="docs/media/operation.mp4">▶ Play the walkthrough</a></p>

<p align="center"><img src="docs/media/ornament-tide.svg" width="480" alt=""></p>

<a id="install"></a>
## 03 · Install & First Steps

Open the plugin manager in DeepSeek Harness, choose **Add plugin**, and enter:

```text
dsh-whale-isle-wallpaper
```

After installation, open **Whale Isle** from the bottom of the sidebar, or press `Alt + Shift + W` anywhere. To update, check for a newer compatible version in the plugin details and restart DSH if prompted.

**Three steps to begin:**

1. **Choose a view** — Pick a wallpaper in the library, switch between *Chat only* and *Fill window*, then adjust visibility, blur, or open *Framing*.
2. **Craft a detail** — Open the upper-right tools menu → *Interface Atelier*, enable *Pick element*, click a component in the preview, and tune material, typography, stroke, and light.
3. **Make it your own** — Open *Wallpaper Studio*, pick a template, add layers, write your own type, then press `Ctrl / ⌘ + S` to save and apply it as a wallpaper, or `Ctrl / ⌘ + E` to export a PNG.

<a id="features"></a>
## 04 · Feature Atlas

<details>
<summary><strong>Wallpaper Library & Living Wallpapers</strong></summary>

- **A window of its own** — Opens in a separate window or a draggable, resizable floating window. The current wallpaper and display settings sit on the left; the searchable library sits on the right with tabs for *All / Favorites / Local / Collected / Works* and large or compact density.
- **Living wallpapers** — Fourteen dynamic presets install on demand. Cards and details show download progress, with cancel, retry, and uninstall. Once installed they play locally and offline; downloads are verified by SHA-256 against `lib/preset-meta.json`.
- **Tuned preset appearances** — Each of the nine new official wallpapers ships with its own tuned interface style. Picking one applies a matching glass composer, sidebar, message bubbles, reply card, and light effect automatically; everything remains editable in Interface Atelier, and restoring the shared style is one click.
- **Display settings** — Wallpaper visibility, *Chat only* / *Fill window*, visibility 10–100%, blur 0–20 px, and rotation intervals of off, 1, 5, 15, 30, or 60 minutes.
- **Framing** — Per-wallpaper fit mode (cover, contain, stretch), zoom, horizontal/vertical offset, and matte color. Zoom with the wheel and drag to reposition.
- **Import & sync** — PNG, JPG, GIF, WebP, AVIF, MP4, and WebM up to 200 MB per file, via multi-select or drag-and-drop. Sync from Wallpaper Engine in bulk with automatic de-duplication.
- **Wallpaper Engine** — Open **Add wallpaper → Wallpaper Engine sync** to read installed projects from your local Steam libraries, preferring a project's embedded MP4. Falls back to its cover when no usable video exists; originals are not copied and Wallpaper Engine does not need to run.

</details>

<details>
<summary><strong>Interface Atelier</strong></summary>

- **Mirrored workbench** — The right pane mirrors the current DSH page at scale, with refresh, 100%–300% zoom, and fit-to-window. The real workbench remains fully interactive.
- **Precise picking** — Hover to highlight and click to select; `Esc` leaves picking, and `Ctrl / ⌘ + B` toggles it. Every pick generates a unique selector for that exact element, so styling **never spills over to a whole region or every similar component**. Clicking a button's text or icon still selects the button itself.
- **Built-in components** — Chat composer, composer buttons, editor, user bubble, assistant reply, top bar, left sidebar, home title, chat background, sidebar buttons, right panel, bottom panel, code block, links, menus, dialogs, global buttons, and global font. Choose a built-in group from the component dropdown when you explicitly want to style every matching component; any picked element is also saved on its own.
- **Material presets** — Deep Sea Glass, Moon Mist, Ink Night, and Clear. One click applies a preset; manual edits clear the preset highlight.
- **Card material** — Surface and gradient toggles, base and end colors, opacity, blur, radius, shadow, gradient angle, stroke color, stroke width, and intensity.
- **Typography** — A searchable font picker that reads installed system fonts and includes curated Chinese, Latin, monospace, and script groups with live type previews. You can also type a font name directly, then tune size, weight, letter spacing, color, and italic. Search text does not alter the component font until you choose an option or press Enter.
- **Living light** — Four particle kinds (starlight, bokeh, first snow, dust) with count, speed, and color controls including quick color swatches. Particles overlay the workbench without altering wallpaper framing.
- **Scope & live feedback** — Per-wallpaper or universal styles. Sliders and presets update both the preview and the actual DSH page immediately; revert one component, restore universal styles, reset everything, or save.

</details>

<details>
<summary><strong>Wallpaper Studio</strong></summary>

- **Canvas** — Built-in 16:9, 2K, 4K, ultrawide, square, and phone sizes, plus custom dimensions from 500–3840 px. Lock aspect ratio, zoom, fit, and undo/redo.
- **Twelve layer types** — Text, image, gradient, sticker, circle, rounded rectangle, star, heart, glow, starlight, line, and wave.
- **Assets & templates** — A searchable sticker, light, and texture library, plus four one-click layout templates (*Letter from the Sea*, *Editorial Cover*, *Quiet Space*, *Neon Tide*).
- **Layer tools** — Bring forward/back, duplicate, delete, hide, lock, align to canvas, center guides, and snap to a 5% grid. Nudge with arrow keys; hold `Alt` while dragging to bypass snapping.
- **Images** — Drop images in, move them, and scale proportionally from the corners. Flip horizontally/vertically and tune blend mode and opacity.
- **Text** — Double-click to edit. Search fonts or import local TTF, OTF, WOFF, or WOFF2 files up to 20 MB. Four styles (title, subtitle, quote, neon), weights from thin to extra-bold, italic, underline, strikethrough, uppercase, size, line height, letter spacing, color, solid/gradient/texture fill, plus glow, stroke, shadow, and a background bar.
- **Background & effects** — Use the base image or a pure gradient (eight presets; linear, radial, or solid). Tune base opacity, scale, offset, brightness, saturation, contrast, hue, and soft focus; six filters plus a starlight effect.
- **Motion preview** — Float, breathe, sway, push, and flicker, with adjustable period and amplitude. Motion is preview-only; export and applied wallpapers are static PNGs.
- **Export & save** — `Ctrl / ⌘ + E` exports a static PNG. `Ctrl / ⌘ + S` saves the work as a wallpaper and applies it immediately while keeping layers, fonts, and assets, so you can reopen it from *Works* later.

</details>

<details>
<summary><strong>Local-first & Privacy</strong></summary>

- Wallpapers, imported copies, thumbnails, project files, and style settings are stored on this computer and are never uploaded to the cloud.
- Network access is used only for on-demand preset downloads. The download source is chosen by the public IP: **mainland China IPs prefer npmmirror** (versioned media-package tarballs on `registry.npmmirror.com`), **other regions prefer GitHub directly**; if either fails, the other sources are tried (including the public accelerators `gh-proxy.com` and `ghfast.top`). Downloads respect Windows system proxy settings and `HTTPS_PROXY` / `HTTP_PROXY`, or a dedicated proxy via `DSH_WHALE_MEDIA_PROXY`.
- Set `DSH_WHALE_MEDIA_REGION` to `cn` or `global` to pin the route (by default a lightweight public IP-country lookup is used). `DSH_WHALE_MEDIA_NPM_BASE` overrides the npmmirror base URL, or set it to `off` to disable the domestic source. `DSH_WHALE_MEDIA_MIRRORS` replaces the public accelerator list (or `off` for direct connections only), and `DSH_WHALE_MEDIA_BASE` points to your own mirror directory. Fully restart DSH after changing environment variables.
- Clearing the DSH WebView's site data may also remove imported wallpaper copies and local projects; keep your original files.

</details>

### Fresh from the tide

- **A richer font picker** — A searchable font dropdown replaces the old datalist, reads installed system fonts, keeps a curated fallback, and adds groups, live previews, and keyboard selection.
- **Picking affects one element** — Interface picks now resolve to a unique selector, restyling only the component you clicked instead of a whole region.
- **A steadier layout** — Fixed the workspace jumping upward and leaving blank space after enabling custom typography; button, card, and type changes now stay where you put them.

See [CHANGELOG.md](CHANGELOG.md) for the full history.

<a id="shortcuts"></a>
## 05 · Shortcuts

| Shortcut | Action |
| --- | --- |
| `Alt + Shift + W` | Open or focus Whale Isle |
| `Esc` | Leave pick mode / close a menu / stop motion preview |
| `Ctrl / ⌘ + B` | Toggle *Pick element* in Interface Atelier |
| `Ctrl / ⌘ + S` | Wallpaper Studio: save & apply |
| `Ctrl / ⌘ + E` | Wallpaper Studio: export a static PNG |
| `Ctrl / ⌘ + Z` / `Ctrl / ⌘ + Shift + Z` | Undo / redo |
| `Ctrl / ⌘ + D` | Duplicate the selected layer |
| `Delete` / `Backspace` | Remove the selected layer |
| Arrow keys / `Shift` + arrow keys | Nudge by 1 px / 10 px |
| Space + drag / middle mouse | Pan the studio canvas |
| `Ctrl` + `+` / `-` / `0` | Zoom in / out / fit canvas |
| `Ctrl / ⌘ + ;` | Show / hide center guides |
| `Alt` + drag | Temporarily bypass snapping |

<a id="data"></a>
## 06 · Compatibility & Data

- Built for **DeepSeek Harness 0.3.0-rc.4** (`0.3.0-rc.4` through `<0.3.1-0`).
- Dynamic presets install to `~/.dsh/data/dsh-whale-isle-wallpaper/presets/` by default, are verified by SHA-256, and replace files atomically. Installed videos can be uninstalled from wallpaper details; removing the active one restores the default static wallpaper.
- Offline bundles include every preset video; a source checkout with all `art/*.mp4` files also counts as installed.
- Video playback depends on the media formats supported by your DSH client.

<a id="development"></a>
## 07 · Development & Testing

Requires Node.js 22.14 or newer, npm, and Chrome.

```powershell
npm ci
npm run check
npm run build
npm test
```

`npm run build` refreshes the bundles in `lib/`. Tests cover preset downloads, verification, local playback, cancel and uninstall; local media, wallpaper display and import; Interface Atelier picking, font list, presets, and save/restore; Wallpaper Engine sync; Wallpaper Studio dragging, layers, text, saving, and export; and cleanup when the plugin reloads.

Before publishing a new version, update the version in `package.json`, then check, build, test, and publish:

```powershell
npm run check
npm run build
npm test
npm publish
```

<a id="license"></a>
## 08 · License

<p align="center"><img src="docs/media/ornament-tide.svg" width="480" alt=""></p>

<p align="center">Keep your favorite view for every conversation.</p>

<p align="center"><sub><a href="LICENSE">MIT</a> © 豆汁 · <a href="https://github.com/ByteArbor">ByteArbor</a> · <a href="README.md">阅读中文版</a></sub></p>

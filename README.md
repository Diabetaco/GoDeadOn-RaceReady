<div align="center">

# ⚡ RaceReady

**One-click drag racing software installer**

[![Build](https://github.com/GoDeadOn/RaceReady/actions/workflows/build.yml/badge.svg)](https://github.com/GoDeadOn/RaceReady/actions/workflows/build.yml)
[![Latest Release](https://img.shields.io/github/v/release/GoDeadOn/RaceReady?color=CC0000)](https://github.com/GoDeadOn/RaceReady/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-white.svg)](LICENSE)

*Stop hunting through vendor websites on race morning. Select what you need, hit Install, get back to racing.*

</div>

---

## What it does

RaceReady is a Windows desktop app that gets every piece of drag racing software you need downloaded and ready in one shot. Roll up to the track with a new laptop and be fully configured in minutes.

- **Select** the tools you need from a searchable, filterable catalog
- **Install** with one click — RaceReady downloads the installer directly and runs it silently, or opens the vendor's page if a direct link isn't available
- **Re-launch** any installer you've already downloaded straight from the app, no hunting through folders
- **Find your downloads** instantly with the built-in folder shortcut — everything saves to `Documents\RaceReady Downloads`

### Current catalog

| Software | Vendor | Category | Type |
|---|---|---|---|
| MSD View v4.5.8 | MSD | Ignition | Direct download |
| DataLink II v4.9.0 | Racepak | Data Logging | Direct download |
| Holley EFI v6.0.400 | Holley | EFI Tuning | Direct download |

> See [CATALOG.md](CATALOG.md) for the full field reference and how to add entries. The catalog is intentionally small right now — only entries with verified direct download links are included.

---

## Download

Go to the [**Releases**](../../releases/latest) page and grab the latest:

- **`RaceReady Setup x.x.x.exe`** — Full installer, creates a Start Menu shortcut *(recommended)*
- **`RaceReady x.x.x Portable.exe`** — Single file, run anywhere, no install needed

---

## How to use

1. **Launch RaceReady**
2. **Select** the software you want — click cards to check them, or use *Select All*
3. **Filter** by category or search by name/vendor
4. **Click Install Selected** — RaceReady downloads and silently runs each installer
5. After installing, a **▶ Run** button appears on the card to re-launch the installer any time
6. Use **Open Folder** at the bottom of the install panel to browse all downloaded files

> Downloaded installers are saved permanently to `Documents\RaceReady Downloads`. The Run button reappears automatically on the next launch if the file is still there.

---

## How to add, remove, or change software

All entries live in **`src/software-catalog.js`**. Each entry looks like:

```js
{
  id:           'msd-view',
  name:         'MSD View',
  vendor:       'MSD',
  category:     'Ignition',
  description:  'Short description shown on the card.',
  downloadType: 'direct',        // 'direct' downloads the exe | 'page' opens browser
  downloadUrl:  'https://…/installer.exe',
  filename:     'installer.exe', // what to save it as
  silentArgs:   ['/S'],          // silent install flags (NSIS = /S, Inno = /VERYSILENT)
  pageUrl:      'https://…',     // vendor support page (used by the ↗ link button)
  icon:         'https://…',     // image URL, emoji, or null (shows vendor initial)
  tags:         ['Ignition', 'MSD'],
  popular:      true,
}
```

Full documentation: **[CATALOG.md](CATALOG.md)**

---

## Build locally

**Requirements:** Node.js 18+ and npm

```bash
# Clone
git clone https://github.com/GoDeadOn/RaceReady.git
cd RaceReady

# Install dependencies
npm install

# Run in dev mode (opens the app immediately)
npm start

# Build the Windows .exe
npm run build
# Output goes to /dist
```

---

## GitHub Actions — automated builds

Builds run automatically on every push to `main` or `dev`. Artifacts are available under the Actions tab for 14 days.

| Event | Builds? | Creates Release? |
|---|---|---|
| Push to `dev` | ✅ | ❌ |
| Push to `main` | ✅ | ❌ |
| PR to `main` or `dev` | ✅ | ❌ |
| Push tag `v1.0.0` | ✅ | ✅ public |

To cut a public release:

```bash
git tag v1.0.0
git push origin v1.0.0
```

GitHub Actions builds the `.exe`, creates a Release, and attaches both the installer and portable builds automatically.

---

## Contributing

Want to add a tool or fix a broken download link? Contributions are welcome.

1. Fork the repo
2. Add or edit entries in `src/software-catalog.js` following the [CATALOG.md](CATALOG.md) guide
3. Open a Pull Request with a short description of what you added/changed

Please keep entries focused on **drag racing and performance tuning** software. Direct download links only — no links that require login or are known to rotate/expire.

---

## Project structure

```
RaceReady/
├── main.js                   # Electron main process (window, IPC, downloads, launch)
├── preload.js                # Secure bridge between main and renderer
├── src/
│   ├── index.html            # App shell
│   ├── software-catalog.js   # ← Edit this to add/remove/change software
│   ├── renderer.js           # UI logic
│   └── styles.css            # Dark racing theme
├── assets/
│   └── icon.ico              # App icon
├── .github/
│   └── workflows/
│       └── build.yml         # CI/CD — builds .exe on push to main or dev
├── CATALOG.md                # Software entry format reference
├── CONTRIBUTING.md
└── package.json              # Dependencies and electron-builder config
```

---

## License

MIT — see [LICENSE](LICENSE) for details.

---

<div align="center">
Built by <strong>GoDeadOn</strong> · Go Fast or Go Home
</div>

# Software Catalog

All software entries live in **`src/software-catalog.js`** inside the `window.SOFTWARE_CATALOG` array.  
Each entry is a plain JavaScript object. Here's everything you need to know to add, edit, or remove one.

---

## Entry format

```js
{
  id:           'unique-kebab-case-id',     // must be unique across all entries
  name:         'Display Name',             // shown on the card
  vendor:       'Vendor / Manufacturer',    // shown below the name
  category:     'EFI Tuning',              // used for the filter tabs — see categories below
  description:  'One or two sentences…',   // shown on the card body
  downloadType: 'page',                    // 'page' or 'direct' — see below
  pageUrl:      'https://vendor.com/…',    // used when downloadType is 'page'
  downloadUrl:  'https://…/installer.exe', // used when downloadType is 'direct'
  filename:     'MyApp-installer.exe',     // optional — override the saved filename
  silentArgs:   ['/S'],                    // optional — silent install switches
  icon:         '⚡',                       // emoji shown on the card
  tags:         ['EFI', 'Tuning'],         // short keyword tags (max 3 shown)
  popular:      true,                      // shows a red "Popular" badge
}
```

---

## `downloadType` values

| Value | What happens when the user clicks Install |
|---|---|
| `'page'` | Opens the vendor's download page in the user's default browser. Use this for software that requires a login, captcha, or manual download step. |
| `'direct'` | RaceReady downloads the `.exe` directly and silently runs the installer. Only use this when you have a stable, direct link to the installer file. |

---

## Silent install switches (common)

Most Windows installers support a silent flag. Pass it in `silentArgs`:

| Installer type | Silent flag |
|---|---|
| NSIS (most common) | `['/S']` |
| Inno Setup | `['/VERYSILENT', '/SUPPRESSMSGBOXES']` |
| InstallShield | `['/s', '/v/qn']` |
| MSI | `['/quiet', '/norestart']` |

---

## Categories

Use one of the existing categories to keep the filter tabs clean, or add a new one:

- `EFI Tuning`
- `Ignition`
- `Data Logging`
- `Air/Fuel`
- `Nitrous`
- `Launch / Timing`
- `Suspension`
- `Diagnostics`

New categories appear automatically in the filter tabs — no extra code needed.

---

## How to add software

1. Open `src/renderer.js`
2. Find the `SOFTWARE_CATALOG` array
3. Add a new object following the format above
4. Make sure the `id` is unique
5. Save — changes appear instantly in dev mode (`npm start`)

### Example — adding a new entry

```js
{
  id:           'edelbrock-pro-flo',
  name:         'Edelbrock Pro-Flo Connect',
  vendor:       'Edelbrock',
  category:     'EFI Tuning',
  description:  'Bluetooth tuning app for Edelbrock Pro-Flo 4 EFI systems. Adjust fuel trims and view live data.',
  downloadType: 'page',
  pageUrl:      'https://www.edelbrock.com/tech-support/',
  icon:         '⚡',
  tags:         ['EFI', 'Edelbrock'],
  popular:      false,
},
```

---

## How to remove software

Delete the entire object (from `{` to `},`) for that entry in `SOFTWARE_CATALOG`.

---

## How to change a download URL

Find the entry by its `id` or `name` and update either `pageUrl` (for browser-based downloads) or `downloadUrl` (for direct downloads).

---

## Want to submit a new tool?

Open a Pull Request! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

# Contributing to RaceReady

Thanks for helping make race-day setup faster for everyone.

## What we're looking for

- New drag racing / performance software entries
- Updated or corrected download URLs
- Bug fixes in the installer UI
- UI/UX improvements

## What doesn't belong

- General-purpose tools (browsers, text editors, etc.)
- Road racing / circle track software that isn't used in drag racing
- Pirated or cracked software links

---

## Adding or updating software (no coding required)

1. Fork this repository
2. Open `src/renderer.js`
3. Find the `SOFTWARE_CATALOG` array and add/edit an entry — see [CATALOG.md](CATALOG.md) for the full format
4. Test it locally with `npm start`
5. Open a Pull Request with:
   - What software you added or changed
   - A link to the vendor's official download page so we can verify it

---

## Reporting a broken link

Open an [Issue](../../issues/new) and include:
- The software name
- The broken URL
- The correct URL if you know it

---

## Code contributions

- Keep changes focused — one PR per feature or fix
- Follow the existing code style (vanilla JS, no frameworks)
- Test the app with `npm start` before submitting

---

## Questions?

Open an Issue or start a Discussion.

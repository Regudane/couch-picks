# Couch Picks

What to watch next, picked from what you've loved, liked and dropped, with Chinese and Korean dramas first.
It is a home-screen web app: open its address in Safari on the iPhone, then Share, Add to Home Screen.

- **Code only.** Nothing personal lives in this repository. The list (`data.json`: people, rated titles, the
  latest picks) and the pictures you add (`art.json`) stay on the phone and in the signed-in person's OneDrive
  (`Apps/Couch Picks`).
- **Sign-in** uses the same Microsoft registration as the Loose Ends, HSK and Recomp phone apps (PKCE, no
  secret). The app's address has to be listed there as a single-page-app redirect address.
- **Sync.** Every change is saved on the phone first, then sent to OneDrive. Each person, title and picture
  carries the time it last changed, so the newer copy wins; removals are remembered in `gone`.
- **New picks** come from Claude over the API, with the person's own Claude API key, pasted once in Settings and
  kept only on the phone (IndexedDB). Calls go straight from the phone to Anthropic (its browser access header),
  with no server in between.
- **Pictures** are ones you add yourself (a screenshot or photo), shrunk to poster size. The app never fetches
  pictures from other websites.
- **Locked down.** The Content Security Policy only allows this site's own scripts, and network calls only to
  Microsoft sign-in, Graph, OneDrive and Anthropic's API (plus Google Fonts for the Chinese and Korean brush
  faces).
- **Works with weak signal.** `sw.js` keeps the app's files on the phone. Change `VERSION` in `sw.js` (and
  `version` in `config.js`) with every release.

Files: `index.html`, `css/app.css`, `config.js`, `js/auth.js` (Microsoft sign-in), `js/graph.js` (OneDrive),
`js/store.js` (the list on the phone and its sync), `js/claude.js` (Claude over the API), `js/app.js` (the
app), `sw.js`, `manifest.webmanifest`, `fonts/`, `icons/`.

## Credits

Typefaces: Big Shoulders Display, Figtree and Instrument Serif (kept with the app), Ma Shan Zheng and Nanum
Brush Script (Google Fonts), all SIL Open Font License 1.1.

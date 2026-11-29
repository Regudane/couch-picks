/*
  Couch Picks' list, kept on this phone and in the signed-in person's OneDrive (Apps/Couch Picks).

  - Every change is saved on the phone first, so the app works with no signal, then sent to OneDrive.
  - data.json holds the people, the rated titles, the latest picks and the titles already suggested.
    art.json holds the pictures you add to shows (small poster-sized copies), so data.json stays quick to read.
  - Each person, title and picture carries "u", the time it last changed. When the phone and OneDrive disagree,
    the newer one wins; a removal is remembered in "gone" so an old copy can't bring it back.
  - The phone checks OneDrive when the app opens, when it comes back to the front, every 90 seconds while it's
    open, and a moment after any change.
*/
(function () {
  "use strict";
  const C = window.CP_CONFIG || {};
  const DATA = (C.folder || "Apps/Couch Picks") + "/data.json";
  const ART = (C.folder || "Apps/Couch Picks") + "/art.json";
  const LS = "cp.store.v1";
  const MAPS = ["profiles", "titles"];

  /* ---------- a small key-value store on the phone (IndexedDB), for pictures and the Claude key ---------- */
  function idb() {
    return new Promise((resolve, reject) => {
      const r = indexedDB.open("cp-app", 1);
      r.onupgradeneeded = () => r.result.createObjectStore("kv");
      r.onsuccess = () => resolve(r.result);
      r.onerror = () => reject(r.error);
    });
  }
  async function kvGet(k) {
    const db = await idb();
    return new Promise((resolve, reject) => { const q = db.transaction("kv").objectStore("kv").get(k); q.onsuccess = () => resolve(q.result == null ? null : q.result); q.onerror = () => reject(q.error); });
  }
  async function kvSet(k, v) {
    const db = await idb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("kv", "readwrite");
      if (v == null) tx.objectStore("kv").delete(k); else tx.objectStore("kv").put(v, k);
      tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error);
    });
  }
  window.CPKV = { get: kvGet, set: kvSet };

  let S = null, changed = () => {};
  let timer = 0, running = null, again = false, artSave = 0;

  const canon = (v) => Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.keys(v).sort().reduce((o, k) => { if (v[k] !== undefined) o[k] = canon(v[k]); return o; }, {}) : v;
  const same = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));
  const goneFor = (cols) => { const o = {}; for (const [k, u] of S.gone) if (cols.includes(k.split("/")[0])) o[k] = u; return o; };

  function dataFile() {
    return { app: "couch-picks", v: 1, profiles: Object.fromEntries(S.profiles), titles: Object.fromEntries(S.titles), recs: S.recs || null, seen: S.seen || [], gone: goneFor(MAPS) };
  }
  function artFile() { return { app: "couch-picks", v: 1, art: Object.fromEntries(S.art), gone: goneFor(["art"]) }; }

  /* ---------- on the phone ---------- */
  function saveLocal() {
    try {
      localStorage.setItem(LS, JSON.stringify({
        profiles: Object.fromEntries(S.profiles), titles: Object.fromEntries(S.titles), recs: S.recs, seen: S.seen,
        gone: Object.fromEntries(S.gone), dirty: S.sync.dirty, eTag: S.sync.eTag, artDirty: S.sync.artDirty, artETag: S.sync.artETag, at: S.sync.at,
      }));
    } catch (e) {}
    clearTimeout(artSave);
    artSave = setTimeout(() => { kvSet("art", Object.fromEntries(S.art)).catch(() => {}); }, 300);
  }
  async function loadLocal() {
    let d = null;
    try { d = JSON.parse(localStorage.getItem(LS) || "null"); } catch (e) {}
    if (d) {
      S.profiles = new Map(Object.entries(d.profiles || {}));
      S.titles = new Map(Object.entries(d.titles || {}));
      S.recs = d.recs || null; S.seen = Array.isArray(d.seen) ? d.seen : [];
      S.gone = new Map(Object.entries(d.gone || {}));
      Object.assign(S.sync, { dirty: !!d.dirty, eTag: d.eTag || "", artDirty: !!d.artDirty, artETag: d.artETag || "", at: d.at || 0 });
    }
    try { const a = await kvGet("art"); if (a) S.art = new Map(Object.entries(a)); } catch (e) {}
    return !!d;
  }

  /* A change made in the app: applied here at once, then sent to OneDrive. */
  function write(path, data, op) {
    const parts = path.split("/"), col = parts[0], id = parts.slice(1).join("/"), u = Date.now();
    if (col === "titles" || col === "profiles" || col === "art") {
      const map = S[col];
      if (op === "del") { map.delete(id); S.gone.set(col + "/" + id, u); }
      else {
        const rec = Object.assign({}, op === "patch" ? map.get(id) || {} : {}, data || {});
        rec.u = u; map.set(id, rec); S.gone.delete(col + "/" + id);
      }
      if (col === "art") S.sync.artDirty = true; else S.sync.dirty = true;
    } else if (path === "recs/latest") {
      S.recs = op === "del" ? null : Object.assign({}, op === "patch" ? S.recs || {} : {}, data || {});
      S.sync.dirty = true;
    } else if (path === "recs/seen") {
      S.seen = (data && Array.isArray(data.titles)) ? data.titles.slice(0, 200) : [];
      S.sync.dirty = true;
    } else return false;
    saveLocal(); changed(); soon(1500);
    return true;
  }

  /* ---------- joining the phone's copy with OneDrive's ---------- */
  function mergeGone(remoteGone) {
    let ch = false;
    for (const [k, u] of Object.entries(remoteGone || {})) {
      const n = Number(u) || 0;
      if ((S.gone.get(k) || 0) < n) {
        S.gone.set(k, n); ch = true;
        const p = k.split("/"), m = S[p[0]], id = p.slice(1).join("/");
        if (m instanceof Map && m.has(id) && (Number(m.get(id).u) || 0) <= n) m.delete(id);
      }
    }
    return ch;
  }
  function mergeMap(col, remote) {
    let ch = false;
    const map = S[col];
    for (const [id, r] of Object.entries(remote || {})) {
      if (!r || typeof r !== "object") continue;
      const ru = Number(r.u) || 0;
      if ((S.gone.get(col + "/" + id) || 0) >= ru && S.gone.has(col + "/" + id)) continue;
      const l = map.get(id);
      if (!l || ru > (Number(l.u) || 0)) { map.set(id, r); ch = true; }
    }
    return ch;
  }
  function mergeData(d) {
    let ch = mergeGone(d.gone);
    for (const col of MAPS) ch = mergeMap(col, d[col]) || ch;
    if (d.recs && typeof d.recs === "object" && (Number(d.recs.at) || 0) > (Number(S.recs && S.recs.at) || 0)) { S.recs = d.recs; ch = true; }
    if (Array.isArray(d.seen) && d.seen.length) {
      const all = [...new Set([...(S.seen || []), ...d.seen])].slice(0, 200);
      if (all.length !== (S.seen || []).length) { S.seen = all; ch = true; }
    }
    return ch;
  }
  function mergeArt(d) {
    let ch = mergeGone(d.gone);
    return mergeMap("art", d.art) || ch;
  }

  /* One file: read OneDrive's copy if it changed, join it with the phone's, and send the result back if they differ. */
  async function syncFile(path, kind) {
    const G = window.CPGraph;
    const dirtyKey = kind === "art" ? "artDirty" : "dirty", tagKey = kind === "art" ? "artETag" : "eTag";
    for (let attempt = 0; attempt < 3; attempt++) {
      const it = await G.item(path);
      let remote = null, ch = false;
      if (it) {
        if (it.eTag === S.sync[tagKey] && !S.sync[dirtyKey]) return false;
        remote = await G.readItemJson(it);
        if (!remote || remote.app !== "couch-picks") throw { code: "corrupt", message: path.split("/").pop() + " isn't a Couch Picks file." };
        ch = kind === "art" ? mergeArt(remote) : mergeData(remote);
      }
      const mine = kind === "art" ? artFile() : dataFile();
      if (remote && same(mine, remote)) { S.sync[tagKey] = it.eTag; S.sync[dirtyKey] = false; saveLocal(); return ch; }
      if (!remote && kind === "art" && !S.art.size && !S.gone.size) { S.sync[dirtyKey] = false; return ch; }
      try {
        const res = await G.putJson(path, mine, it ? { ifMatch: it.eTag } : { create: true });
        S.sync[tagKey] = res.eTag || ""; S.sync[dirtyKey] = false; saveLocal();
        return ch;
      } catch (e) {
        if (e && (e.code === "changed" || e.code === "exists")) continue; // someone else saved in between: read again and join again
        throw e;
      }
    }
    throw { code: "busy", message: "OneDrive kept changing while saving. Trying again shortly." };
  }

  async function syncNow() {
    if (!S || S.local || !window.CPAuth.signedIn()) return;
    if (running) { again = true; return running; }
    running = (async () => {
      S.sync.state = "syncing"; changed();
      try {
        const a = await syncFile(DATA, "data");
        const b = await syncFile(ART, "art");
        S.sync.state = "ok"; S.sync.err = ""; S.sync.at = Date.now(); saveLocal();
        if (a || b) changed();
      } catch (e) {
        const code = e && e.code;
        if (code === "signin") {
          if (window.CPAuth.maySilent()) { window.CPAuth.silent(); return; }
          S.sync.state = "signin"; S.sync.err = "Microsoft wants you to sign in again.";
        } else if (code === "offline") { S.sync.state = "offline"; S.sync.err = ""; }
        else { S.sync.state = "error"; S.sync.err = (e && e.message) || "Couldn't reach OneDrive."; }
      } finally {
        running = null; changed();
        if (again) { again = false; soon(400); }
      }
    })();
    return running;
  }
  function soon(ms) { clearTimeout(timer); timer = setTimeout(syncNow, ms); }

  function start() {
    syncNow();
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") soon(200); });
    window.addEventListener("online", () => soon(200));
    setInterval(() => { if (document.visibilityState === "visible") syncNow(); }, 90000);
  }

  function attach(state, onChange) {
    S = state; changed = onChange || changed;
    if (!(S.gone instanceof Map)) S.gone = new Map();
    S.sync = Object.assign({ state: "idle", err: "", at: 0, dirty: false, eTag: "", artDirty: false, artETag: "" }, S.sync || {});
  }
  /* Signing out leaves the phone's copy alone but forgets where OneDrive was up to, so the next sign-in joins afresh. */
  function forgetRemote() { S.sync.eTag = ""; S.sync.artETag = ""; S.sync.dirty = true; S.sync.artDirty = S.art.size > 0; saveLocal(); }

  window.CPStore = { attach, loadLocal, write, syncNow, start, forgetRemote };
})();

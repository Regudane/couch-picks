/*
  New picks, title look-ups and list imports come from Claude over the API, with Charlie's own Claude API key.
  Where the key comes from, in order (the same way Atlas on the laptop works):
    1. a key pasted in Settings on this phone (kept only in this phone's storage), or
    2. the marking scripts' config.json in his OneDrive (CP_CONFIG.claude.keyFile), read only, when signed in.
  The key only ever goes to api.anthropic.com. Calls go straight from the phone to Anthropic, with no server between.

  Workspaces: a key that isn't tied to one workspace (like Charlie's "Marking" key) must name a workspace on every
  Messages request (the anthropic-workspace-id header), or Anthropic answers 400. The app sends the workspace in
  CP_CONFIG.claude.workspace, and if Anthropic says that's wrong it tries without one, then looks the workspaces up.
  Whatever works is remembered on this phone for that key.
*/
(function () {
  "use strict";
  const API = "https://api.anthropic.com";
  const MODELS = { default: "claude-sonnet-5-5", quick: "claude-haiku-5-5" };
  const CFG = (window.CP_CONFIG && window.CP_CONFIG.claude) || {};
  let PASTED = null;      // key pasted on this phone ("" when none)
  let AUTO = null;        // key read from config.json ("" when none)
  let WS = null;          // { tail, id } the workspace that last worked, for the key ending in tail

  const base = (k) => ({ "x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json", "anthropic-dangerous-direct-browser-access": "true" });
  const tail = (k) => String(k || "").slice(-6);
  const looksLikeKey = (v) => typeof v === "string" && /^sk-ant-[A-Za-z0-9_\-]{20,}$/.test(v.trim());

  async function loadPasted() { if (PASTED == null) PASTED = (await window.CPKV.get("claude-key").catch(() => null)) || ""; return PASTED; }
  async function loadAuto() { if (AUTO == null) AUTO = (await window.CPKV.get("claude-key-file").catch(() => null)) || ""; return AUTO; }
  async function loadWs() { if (WS == null) WS = (await window.CPKV.get("claude-ws").catch(() => null)) || {}; return WS; }

  /* The key in use and where it came from. */
  async function keyInfo() {
    const p = await loadPasted();
    if (p) return { key: p, source: "pasted" };
    const a = await loadAuto();
    if (a) return { key: a, source: "file" };
    return { key: "", source: "" };
  }
  async function getKey() { return (await keyInfo()).key; }
  async function setKey(k) { PASTED = k || ""; await window.CPKV.set("claude-key", k || null); }

  /* Finds the API key inside the marking scripts' settings: the usual names first, then any value shaped like a key. */
  function findKey(obj, depth) {
    if (!obj || typeof obj !== "object" || depth > 2) return "";
    for (const name of ["anthropic_api_key", "ANTHROPIC_API_KEY", "claude_api_key", "api_key", "apiKey"]) if (looksLikeKey(obj[name])) return obj[name].trim();
    for (const [name, v] of Object.entries(obj)) if (/anthropic|claude/i.test(name) && looksLikeKey(v)) return v.trim();
    for (const v of Object.values(obj)) if (looksLikeKey(v)) return v.trim();
    for (const v of Object.values(obj)) { const f = findKey(v, (depth || 0) + 1); if (f) return f; }
    return "";
  }
  /* Reads the key from config.json in OneDrive (signed in only). Keeps the last good one if OneDrive can't be reached. */
  async function refreshFileKey() {
    if (!CFG.keyFile || !window.CPAuth || !window.CPAuth.signedIn()) return { ok: false, why: "not_signed_in" };
    try {
      const it = await window.CPGraph.item(CFG.keyFile);
      if (!it) { AUTO = ""; await window.CPKV.set("claude-key-file", null); return { ok: false, why: "missing" }; }
      const k = findKey(await window.CPGraph.readItemJson(it), 0);
      AUTO = k || "";
      await window.CPKV.set("claude-key-file", k || null);
      return { ok: !!k, why: k ? "" : "no_key" };
    } catch (e) {
      await loadAuto();
      return { ok: !!AUTO, why: (e && e.code) || "error" };
    }
  }

  async function rememberWs(key, id) { WS = { tail: tail(key), id: id || "" }; await window.CPKV.set("claude-ws", WS).catch(() => {}); }
  /* Workspaces to try, best guess first. "" means no workspace header. */
  async function wsOrder(key) {
    const w = await loadWs();
    const first = w && w.tail === tail(key) && typeof w.id === "string" ? [w.id] : [];
    return [...new Set([...first, CFG.workspace || "", ""])];
  }
  /* Asks Anthropic which workspaces the key can use (works for keys that aren't tied to one workspace). */
  async function lookUpWorkspaces(key) {
    try {
      const r = await fetch(API + "/v1/organizations/workspaces?include_default=true&limit=20", { headers: base(key), cache: "no-store" });
      if (!r.ok) return [];
      const j = await r.json();
      return (j.data || []).filter((w) => w && w.id && !w.archived_at).map((w) => w.id);
    } catch (e) { return []; }
  }
  const aboutWorkspace = (status, msg) => (status === 400 || status === 404) && /workspace/i.test(msg || "");

  /* POSTs to the Messages API, naming the right workspace. Returns the Response (ok or not, body unread when ok). */
  async function postMessages(key, body, signal) {
    const tried = new Set();
    let order = await wsOrder(key), looked = false, last = null;
    for (let i = 0; i < order.length; i++) {
      const ws = order[i];
      if (tried.has(ws)) continue;
      tried.add(ws);
      const h = base(key);
      if (ws) h["anthropic-workspace-id"] = ws;
      let r;
      try { r = await fetch(API + "/v1/messages", { method: "POST", headers: h, body: JSON.stringify(body), signal, cache: "no-store" }); }
      catch (e) { if (e && e.name === "AbortError") throw { code: "cancelled" }; throw { code: "offline", message: "No connection to Claude." }; }
      if (r.ok) { await rememberWs(key, ws); return r; }
      let j = {}; try { j = await r.clone().json(); } catch (e) {}
      const msg = (j.error && j.error.message) || "";
      last = { r, j, msg };
      if (!aboutWorkspace(r.status, msg)) return r;
      if (i === order.length - 1 && !looked) { looked = true; order = order.concat(await lookUpWorkspaces(key)); }
    }
    return last ? last.r : null;
  }

  /* Turns a failed response into { code, message } in plain words, keeping Anthropic's own message. */
  async function failure(r) {
    let j = {}; try { j = await r.json(); } catch (e) {}
    const msg = (j.error && j.error.message) || "";
    const shown = msg ? "Anthropic said " + r.status + ": " + msg : "Anthropic said " + r.status + ".";
    let code = "upstream_error";
    if (r.status === 401) code = "bad_key";
    else if (r.status === 403) code = "forbidden";
    else if (/credit|billing|balance/i.test(msg) || r.status === 402) code = "no_credit";
    else if (/workspace/i.test(msg)) code = "workspace";
    else if (r.status === 429 || r.status === 529 || r.status >= 500) code = "rate_limited";
    return { code, status: r.status, message: shown, requestId: j.request_id || r.headers.get("request-id") || "" };
  }

  /* A real, tiny request (one word from the quick model, a tiny fraction of a cent), so a key that can't make picks
     (wrong workspace, no credit) is caught in Settings rather than at "Get new picks". */
  async function checkKey(k) {
    k = String(k || "").trim();
    if (!k) return { ok: false, why: "There's no Claude API key yet." };
    let r;
    try { r = await postMessages(k, { model: MODELS.quick, max_tokens: 1, messages: [{ role: "user", content: "Hi" }] }); }
    catch (e) { return { ok: false, why: e && e.code === "offline" ? "No connection to Anthropic. Try again when you have a signal." : "Couldn't reach Anthropic." }; }
    if (r && r.ok) return { ok: true };
    const f = await failure(r);
    if (f.code === "bad_key") return { ok: false, why: "Anthropic says that key isn't right. Copy it again, the whole thing." };
    if (f.code === "no_credit") return { ok: false, why: "That key works, but its account is out of API credit. Top it up in the Claude Console." };
    return { ok: false, why: f.message };
  }

  /* Streams Claude's answer. opts.onText gets { text (the whole answer so far), delta }. Rejects with { code, message, text }. */
  async function sample(prompt, opts) {
    opts = opts || {};
    const key = await getKey();
    if (!key) throw { code: "no_key", message: "No Claude API key yet." };
    const body = { model: MODELS[opts.modelTier] || MODELS.default, max_tokens: opts.maxTokens || 8000, stream: true, messages: [{ role: "user", content: String(prompt) }] };
    // Say how hard to think, so a newer Sonnet, whose own default is lower, keeps thinking as much as Sonnet 5.5 does.
    if (body.model === MODELS.default) body.output_config = { effort: "high" };
    const r = await postMessages(key, body, opts.signal);
    if (!r.ok) throw await failure(r);
    const reader = r.body.getReader(), dec = new TextDecoder();
    let buf = "", text = "", stop = null;
    try {
      for (;;) {
        const x = await reader.read();
        if (x.done) break;
        buf += dec.decode(x.value, { stream: true });
        let k;
        while ((k = buf.indexOf("\n\n")) >= 0) {
          const ev = buf.slice(0, k); buf = buf.slice(k + 2);
          const data = ev.split("\n").filter((l) => l.startsWith("data:")).map((l) => l.slice(5).trim()).join("");
          if (!data) continue;
          let d; try { d = JSON.parse(data); } catch (e) { continue; }
          if (d.type === "content_block_delta" && d.delta && d.delta.type === "text_delta") {
            text += d.delta.text;
            if (opts.onText) { try { opts.onText({ text, delta: d.delta.text }); } catch (e) {} }
          } else if (d.type === "message_delta" && d.delta && d.delta.stop_reason) stop = d.delta.stop_reason;
          else if (d.type === "error") throw { code: /overloaded/i.test((d.error && d.error.type) || "") ? "rate_limited" : "upstream_error", message: "Claude stopped part way: " + ((d.error && d.error.message) || "no reason given."), text };
        }
      }
    } catch (e) {
      if (e && e.name === "AbortError") throw { code: "cancelled", text };
      if (e && e.code) throw e;
      throw { code: "offline", message: "The connection dropped part way.", text };
    }
    if (!text.trim()) throw { code: "empty_completion", message: "Claude gave no answer." };
    return { text, truncated: stop === "max_tokens" };
  }

  /* Asks for data and reads the answer as one JSON value (the whole reply, a fenced block, or first { or [ to last } or ]). */
  sample.json = async function (prompt, opts) {
    const res = await sample(String(prompt) + "\n\nReply with only the JSON, no other words.", Object.assign({}, opts || {}, { onText: null }));
    const t = res.text.trim();
    const tries = [t];
    const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/); if (fence) tries.push(fence[1]);
    const a = Math.min(...["{", "["].map((c) => { const i = t.indexOf(c); return i < 0 ? Infinity : i; }));
    const b = Math.max(t.lastIndexOf("}"), t.lastIndexOf("]"));
    if (a !== Infinity && b > a) tries.push(t.slice(a, b + 1));
    for (const s of tries) { try { return JSON.parse(s); } catch (e) {} }
    throw { code: "invalid_json", message: "The answer wasn't readable.", text: res.text };
  };

  window.CPClaude = { getKey, setKey, keyInfo, refreshFileKey, checkKey, sample, _findKey: findKey };
})();

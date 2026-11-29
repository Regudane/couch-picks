/*
  New picks, title look-ups and list imports come from Claude over the API, with Charlie's own Claude API key,
  pasted once in Settings (the same way Atlas works). The key stays in this phone's storage and goes only to
  api.anthropic.com. Calls go straight from the phone to Anthropic, with no server in between.
*/
(function () {
  "use strict";
  const API = "https://api.anthropic.com";
  const MODELS = { default: "claude-sonnet-5-5", quick: "claude-haiku-5-5" };
  let KEY = null;

  const headers = (k) => ({ "x-api-key": k, "anthropic-version": "2023-06-01", "content-type": "application/json", "anthropic-dangerous-direct-browser-access": "true" });
  async function getKey() { if (KEY == null) KEY = (await window.CPKV.get("claude-key").catch(() => null)) || ""; return KEY; }
  async function setKey(k) { KEY = k || ""; await window.CPKV.set("claude-key", k || null); }
  async function checkKey(k) {
    let r;
    try { r = await fetch(API + "/v1/models?limit=1", { headers: headers(k), cache: "no-store" }); }
    catch (e) { return { ok: false, why: "No connection to Anthropic. Try again when you have a signal." }; }
    if (r.ok) return { ok: true };
    if (r.status === 401) return { ok: false, why: "Anthropic says that key isn't right. Copy it again, the whole thing." };
    if (r.status === 403) return { ok: false, why: "That key isn't allowed to use the API. Check it in the Claude Console." };
    return { ok: false, why: "Anthropic said " + r.status + ". Try again in a minute." };
  }

  /* Streams Claude's answer. opts.onText gets { text (the whole answer so far), delta }. Rejects with { code, message, text }. */
  async function sample(prompt, opts) {
    opts = opts || {};
    const key = await getKey();
    if (!key) throw { code: "no_key", message: "No Claude API key on this phone." };
    const body = { model: MODELS[opts.modelTier] || MODELS.default, max_tokens: opts.maxTokens || 8000, stream: true, messages: [{ role: "user", content: String(prompt) }] };
    let r;
    try { r = await fetch(API + "/v1/messages", { method: "POST", headers: headers(key), body: JSON.stringify(body), signal: opts.signal, cache: "no-store" }); }
    catch (e) { if (e && e.name === "AbortError") throw { code: "cancelled" }; throw { code: "offline", message: "No connection to Claude." }; }
    if (!r.ok) {
      let j = {}; try { j = await r.json(); } catch (e) {}
      const msg = (j.error && j.error.message) || "Claude said " + r.status + ".";
      throw { code: r.status === 401 ? "bad_key" : /credit|billing|balance/i.test(msg) ? "no_credit" : r.status === 429 || r.status === 529 || r.status >= 500 ? "rate_limited" : "upstream_error", message: msg };
    }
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
          else if (d.type === "error") throw { code: /overloaded/i.test((d.error && d.error.type) || "") ? "rate_limited" : "upstream_error", message: (d.error && d.error.message) || "Claude stopped part way.", text };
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

  window.CPClaude = { getKey, setKey, checkKey, sample };
})();

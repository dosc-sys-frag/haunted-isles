/* stand-in for js/account.js in tests: behaves as the real one does on this device, with no server */
window.Account = (function () {
  const AUTH = "hi-auth", has = () => !!localStorage.getItem(AUTH);
  const wipe = async () => { ["hi-favs", "hi-trips", "hi-draft", "hi-page"].forEach((k) => localStorage.removeItem(k)); if (window.Diary) await Diary.clear(); };
  const who = async () => (has() ? { id: "u1", email: localStorage.getItem("t-email") || "james@example.com" } : null);
  const sync = async () => { if (!has()) return false; const f = JSON.parse(localStorage.getItem("hi-favs") || "{}"); if (!f.oxney) { f.oxney = [Date.now() - 5000, 1]; localStorage.setItem("hi-favs", JSON.stringify(f)); dispatchEvent(new Event("hi-synced")); } return true; };
  return { has, who, sync, nudge: () => {}, ask: async (e) => (/@/.test(e) ? { ok: true } : { error: "email" }),
    enter: async (email, code) => { if (code !== "123456") return false; localStorage.setItem(AUTH, "x"); localStorage.setItem("t-email", email); localStorage.setItem("hi-owner", "u1"); await sync(); return true; },
    out: async () => { localStorage.removeItem(AUTH); }, gone: async () => { localStorage.removeItem(AUTH); localStorage.removeItem("hi-owner"); await wipe(); return true; },
    invite: async () => ({ ok: true }), noMore: async () => ({ ok: true }) };
})();

/* Sauvegarde locale (navigateur) et classement en ligne facultatif. */
const Store = (() => {
  const KEY = "missionOzone.v1";
  let data = { players: {}, current: null };
  try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  let ok = true;

  const save = () => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { ok = false; }
  };
  const uuid = () => (crypto.randomUUID ? crypto.randomUUID() :
    "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c =>
      (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16)));

  const online = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);
  const call = async (path, options = {}) => {
    const r = await fetch(CONFIG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/" + path, {
      ...options, headers: { apikey: CONFIG.supabaseKey, "Content-Type": "application/json" }
    });
    if (!r.ok) throw new Error("HTTP " + r.status);
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };

  return {
    get ok() { return ok; },
    online,
    players: () => Object.values(data.players),
    current: () => data.players[data.current] || null,
    select(id) { data.current = id; save(); },
    create(pseudo, avatar) {
      const p = { id: uuid(), pseudo, avatar, score: 0, answers: {}, seen: {}, done: {}, step: {} };
      data.players[p.id] = p; data.current = p.id; save();
      return p;
    },
    remove(id) { delete data.players[id]; if (data.current === id) data.current = null; save(); },
    save,
    async push(p) {
      if (!online() || !p) return;
      try {
        await call("rpc/submit_score", { method: "POST", body: JSON.stringify({
          p_id: p.id, p_pseudo: p.pseudo, p_avatar: p.avatar, p_score: p.score, p_badges: Object.keys(p.done).length }) });
      } catch (e) { console.warn("Classement en ligne indisponible :", e.message); }
    },
    top: () => call("scores?select=pseudo,avatar,score,badges&order=score.desc&limit=50")
  };
})();

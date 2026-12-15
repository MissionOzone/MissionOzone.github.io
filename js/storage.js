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

  const supa = () => !!(CONFIG.supabaseUrl && CONFIG.supabaseKey);
  // Base de données de la page publiée sur Claude (absente hors de Claude : valeur null).
  const dbReady = (async () => {
    try {
      if (!(window.claude && claude.use)) return null;
      return await Promise.race([claude.use("db"), new Promise(r => setTimeout(() => r(null), 8000))]);
    } catch (e) { return null; }
  })();
  let chain = Promise.resolve();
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
    // "supabase", "db" ou null (classement de cet appareil seulement)
    async mode() { if (supa()) return "supabase"; return (await dbReady) ? "db" : null; },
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
    push(p) {
      if (!p) return Promise.resolve();
      const snap = { pseudo: p.pseudo, avatar: p.avatar, score: p.score, badges: Object.keys(p.done).length };
      chain = chain.then(async () => {
        try {
          if (supa()) {
            await call("rpc/submit_score", { method: "POST", body: JSON.stringify({
              p_id: p.id, p_pseudo: snap.pseudo, p_avatar: snap.avatar, p_score: snap.score, p_badges: snap.badges }) });
          } else {
            const db = await dbReady;
            if (db) await db.doc("scores/" + p.id).set({ ...snap, updated: Date.now() });
          }
        } catch (e) { console.warn("Classement en ligne indisponible :", e.message || e.code); }
      });
      return chain;
    },
    async top() {
      if (supa()) return call("scores?select=pseudo,avatar,score,badges&order=score.desc&limit=50");
      const db = await dbReady;
      const q = await db.collection("scores").orderBy("score", "desc").limit(50).get();
      return q.docs.map(d => d.data());
    }
  };
})();

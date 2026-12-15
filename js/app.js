/* Navigation, questions, corrections et points. */
(() => {
  const app = document.getElementById("app");
  const bar = document.getElementById("topbar");
  const $ = s => app.querySelector(s);
  const $$ = s => [...app.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const me = () => Store.current();
  const level = s => [...NIVEAUX].reverse().find(n => s >= n[0])[1];
  const doneCount = p => MISSIONS.filter(m => p.done[m.id]).length;
  const unlocked = (p, id) => id === 1 || !!p.done[id - 1];

  /* ---------- Structure commune ---------- */
  function show(html, theme = 0, cls = "") {
    Games.stop();
    document.body.dataset.mission = theme;
    app.innerHTML = `<section class="screen ${cls}">${html}</section>`;
    hud();
    window.scrollTo(0, 0);
    const h = app.querySelector("h1, h2");
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
  }
  function hud() {
    const p = me();
    bar.innerHTML = `
      <button class="brand" data-go="home">MISSION <span>OZONE</span></button>
      <nav aria-label="Menu principal">
        <button data-go="home">Accueil</button>
        <button data-go="map">Missions</button>
        <button data-go="ranking">Classement</button>
      </nav>
      ${p ? `<div class="agent">${Art.avatar(p.avatar)}<div><b>${esc(p.pseudo)}</b><small>${level(p.score)}</small></div>
        <div class="points" aria-label="Score"><b id="score">${p.score}</b> pts</div></div>
        <div class="progress" role="progressbar" aria-label="Progression" aria-valuemin="0" aria-valuemax="5" aria-valuenow="${doneCount(p)}"><i style="width:${doneCount(p) * 20}%"></i></div>` : ""}`;
  }
  bar.addEventListener("click", e => {
    const b = e.target.closest("[data-go]");
    if (b) ({ home, map, ranking })[b.dataset.go]();
  });
  function addPoints(n) {
    const p = me(); p.score += n; Store.save(); Store.push(p); hud();
    const el = bar.querySelector(".points"); if (el) el.classList.add("bump");
  }

  /* ---------- Accueil, aide, profil ---------- */
  function home() {
    const p = me();
    show(`
      <div class="hero">
        <div>
          <p class="alert">Alerte planète Terre !</p>
          <h1>MISSION <span>OZONE</span></h1>
          <p class="slogan">« Une mission. Une planète. À toi de jouer ! »</p>
          <p class="story">La couche d'ozone est menacée. Les rayons ultraviolets représentent un danger pour les êtres vivants. Tu as été choisi pour devenir un agent de MISSION OZONE. Réussis les différentes missions, découvre les secrets de l'atmosphère et aide à protéger notre planète !</p>
          <div class="actions">
            <button class="btn big" id="start">COMMENCER LA MISSION</button>
            <button class="btn ghost big" id="how">COMMENT JOUER ?</button>
          </div>
          ${p ? `<p class="who">Agent actuel : <b>${esc(p.pseudo)}</b> <button class="link" id="switch">Changer de joueur</button></p>` : ""}
        </div>
        ${Art.earth()}
      </div>`);
    $("#start").onclick = () => me() ? map() : profile();
    $("#how").onclick = howto;
    if (p) $("#switch").onclick = profile;
  }
  function howto() {
    show(`<h2>Comment jouer ?</h2>
      <ol class="steps">
        <li>Choisis ton pseudo et ton avatar.</li>
        <li>Termine les missions dans l'ordre : chacune débloque la suivante.</li>
        <li>Après chaque réponse, lis la correction. Si tu t'es trompé, une seconde chance t'attend.</li>
        <li>Gagne des points, des badges, et grimpe dans le classement.</li>
      </ol>
      <h3>Barème</h3>
      <table class="rules"><tbody>
        <tr><td>Bonne réponse</td><td>+${BAREME.bonne}</td></tr>
        <tr><td>Question difficile réussie</td><td>+${BAREME.difficile}</td></tr>
        <tr><td>Bonne réponse en moins de ${BAREME.delaiRapide} s</td><td>+${BAREME.rapide} en bonus</td></tr>
        <tr><td>Seconde chance réussie</td><td>+${BAREME.secondeChance}</td></tr>
        <tr><td>Mission terminée</td><td>+${BAREME.mission}</td></tr>
        <tr><td>Mauvaise réponse</td><td>0, sans pénalité</td></tr>
      </tbody></table>
      <p class="note">Seul ton premier essai sur chaque question rapporte des points. Rejouer une mission sert à réviser.</p>
      <button class="btn" id="go">C'est parti</button>`, 0, "narrow");
    $("#go").onclick = () => me() ? map() : profile();
  }
  function profile() {
    const list = Store.players();
    let chosen = 0;
    show(`<h2>Crée ton profil d'agent</h2>
      <form id="form" novalidate>
        <label for="pseudo">Ton pseudo (pas ton vrai nom de famille)</label>
        <input id="pseudo" maxlength="16" autocomplete="off" placeholder="Ex : Comète42">
        <p class="error" id="err" role="alert"></p>
        <fieldset><legend>Ton avatar</legend><div class="avatars">
          ${Art.AVATARS.map((a, i) => `<button type="button" class="pick" data-i="${i}" aria-pressed="${i === 0}">${Art.avatar(i)}<span>${a.nom}</span></button>`).join("")}
        </div></fieldset>
        <button class="btn big" type="submit">Valider mon profil</button>
      </form>
      ${list.length ? `<h3>Reprendre une partie sur cet appareil</h3><ul class="saves">
        ${list.map(p => `<li><button class="save" data-id="${p.id}">${Art.avatar(p.avatar)}<b>${esc(p.pseudo)}</b><span>${p.score} pts</span></button><button class="link del" data-id="${p.id}">Supprimer</button></li>`).join("")}
      </ul>` : ""}`, 0, "narrow");
    $$(".pick").forEach(b => b.onclick = () => {
      chosen = +b.dataset.i;
      $$(".pick").forEach(x => x.setAttribute("aria-pressed", x === b));
    });
    $("#form").onsubmit = e => {
      e.preventDefault();
      const name = $("#pseudo").value.trim().replace(/\s+/g, " ");
      if (name.length < 2) return $("#err").textContent = "Écris un pseudo d'au moins 2 caractères.";
      if (list.some(p => p.pseudo.toLowerCase() === name.toLowerCase())) return $("#err").textContent = "Ce pseudo existe déjà ici. Reprends la partie ci-dessous ou choisis-en un autre.";
      Store.create(name, chosen); Store.push(me()); map();
    };
    $$(".save").forEach(b => b.onclick = () => { Store.select(b.dataset.id); map(); });
    $$(".del").forEach(b => b.onclick = () => {
      if (b.dataset.sure) { Store.remove(b.dataset.id); profile(); }
      else { b.dataset.sure = 1; b.textContent = "Confirmer la suppression"; }
    });
  }

  /* ---------- Carte des missions ---------- */
  function map() {
    const p = me();
    if (!p) return profile();
    show(`<h2>Carte des missions</h2>
      <p>${doneCount(p)} mission${doneCount(p) > 1 ? "s" : ""} sur 5 terminée${doneCount(p) > 1 ? "s" : ""}.</p>
      <ol class="map">
        ${MISSIONS.map(m => {
          const open = unlocked(p, m.id), done = p.done[m.id], started = p.step[m.id] > 0;
          return `<li class="node ${done ? "done" : open ? "open" : "closed"}" style="--c:${m.couleur}">
            <span class="num">${m.id}</span>
            <div class="info"><h3>${m.titre}</h3><p>${open ? m.objectif : "Termine la mission " + (m.id - 1) + " pour débloquer celle-ci."}</p></div>
            ${open ? `<div class="node-actions">
              <button class="btn" data-play="${m.id}">${done ? "Rejouer" : started ? "Reprendre" : "Jouer"}</button>
              ${!done && started ? `<button class="link" data-restart="${m.id}">Recommencer</button>` : ""}
            </div>` : `<span class="lock">🔒 Verrouillée</span>`}
          </li>`;
        }).join("")}
      </ol>
      <h3>Tes badges</h3>
      <ul class="badges">${MISSIONS.map(m => `<li class="${p.done[m.id] ? "" : "off"}">${Art.badge(m.badge.icone, m.couleur, !p.done[m.id])}<span>${m.badge.nom}</span></li>`).join("")}</ul>
      ${p.done[5] ? `<button class="btn" id="victory">Revoir l'écran de victoire</button>` : ""}`);
    $$("[data-play]").forEach(b => b.onclick = () => {
      const m = MISSIONS[b.dataset.play - 1];
      if (p.done[m.id]) { p.step[m.id] = 0; Store.save(); }
      briefing(m);
    });
    $$("[data-restart]").forEach(b => b.onclick = () => { p.step[b.dataset.restart] = 0; Store.save(); briefing(MISSIONS[b.dataset.restart - 1]); });
    if (p.done[5]) $("#victory").onclick = victory;
  }

  /* ---------- Déroulement d'une mission ---------- */
  function briefing(m) {
    const step = me().step[m.id] || 0;
    show(`<p class="kicker">Mission ${m.id} · ${m.decor}</p><h2>${m.titre}</h2>
      <p class="goal">${m.objectif}</p>
      <ul class="facts">${m.infos.map(i => `<li>${i}</li>`).join("")}</ul>
      <div class="actions">
        <button class="btn big" id="go">${step ? "Reprendre à la question " + (step + 1) : "Lancer la mission"}</button>
        <button class="btn ghost" id="back">Retour à la carte</button>
      </div>`, m.id, "narrow");
    $("#back").onclick = map;
    $("#go").onclick = () => {
      if (!step && m.id === 2) { show(`<div id="game"></div>`, 2, "narrow"); Games.uv($("#game"), () => ask(m, 0)); }
      else if (!step && m.id === 3) { show(`<div id="game"></div>`, 3, "narrow"); Games.enquete($("#game"), m.indices, () => ask(m, 0)); }
      else ask(m, step);
    };
  }

  /* ---------- Une question (ou sa seconde chance) ---------- */
  function ask(m, index, retry = false) {
    const p = me();
    const base = m.questions[index];
    if (!base) return complete(m);
    const q = retry ? base.retry : base;
    const key = retry ? base.id + "r" : base.id;
    const rec = p.answers[base.id];
    // La seconde chance ne paie que si le premier essai était faux, et une seule fois.
    const already = retry ? !rec || rec.ok || rec.second !== undefined : !!rec;
    // Le bonus de rapidité ne vaut qu'au tout premier affichage (recharger la page ne le rend pas).
    const canBonus = !retry && !p.seen[key];
    p.seen[key] = 1; p.step[m.id] = index; Store.save();
    const started = Date.now();

    show(`<div class="q-head">
        <p class="kicker">Mission ${m.id} · Question ${index + 1}/${m.questions.length}</p>
        <button class="link" id="restart">Recommencer la mission</button>
      </div>
      <div class="dots" aria-hidden="true">${m.questions.map((_, i) => `<i class="${i < index ? "past" : i === index ? "now" : ""}"></i>`).join("")}</div>
      <div class="tags">
        ${retry ? `<span class="tag retry">Seconde chance · +${BAREME.secondeChance}</span>` : ""}
        ${q.dur ? `<span class="tag hard">Question difficile · +${BAREME.difficile}</span>` : ""}
        ${already ? `<span class="tag">Révision : points déjà joués</span>` : ""}
      </div>
      <h2 class="question" data-qid="${base.id}" data-retry="${retry ? 1 : 0}">${q.q}</h2>
      ${canBonus && !already ? `<div class="timer"><span>Bonus rapidité +${BAREME.rapide}</span><i style="animation-duration:${BAREME.delaiRapide}s"></i></div>` : ""}
      <div id="zone"></div>`, m.id, "narrow");
    $("#restart").onclick = () => { p.step[m.id] = 0; Store.save(); briefing(m); };

    let locked = false;
    const answer = res => {
      if (locked) return;
      locked = true;
      let gain = 0, bonus = 0;
      if (!already) {
        if (retry) {
          rec.second = res.ok;
          if (res.ok) gain = BAREME.secondeChance;
        } else {
          p.answers[base.id] = { ok: res.ok };
          if (res.ok) {
            gain = q.dur ? BAREME.difficile : BAREME.bonne;
            if (canBonus && (Date.now() - started) / 1000 < BAREME.delaiRapide) bonus = BAREME.rapide;
          }
        }
        Store.save();
        if (gain + bonus) addPoints(gain + bonus);
      }
      const next = () => {
        if (!res.ok && !retry) return ask(m, index, true);
        p.step[m.id] = index + 1; Store.save();
        ask(m, index + 1);
      };
      const r = p.answers[base.id];
      correction(q, res, gain, bonus, already, !res.ok && !retry, !r.ok && r.second === undefined, next);
    };
    render[q.type]($("#zone"), q, answer);
  }

  /* ---------- Les cinq types de questions ---------- */
  const render = {
    qcm(zone, q, answer) {
      zone.innerHTML = `<div class="choices">${shuffle(q.choix.map((c, i) => i)).map(i => `<button class="choice" data-i="${i}">${q.choix[i].t}</button>`).join("")}</div>`;
      const good = q.choix.find(c => c.ok);
      zone.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        const c = q.choix[b.dataset.i];
        answer({ ok: !!c.ok, mine: c.t, good: good.t, why: c.why });
      });
    },
    vf(zone, q, answer) {
      const name = v => v ? "Vrai" : "Faux";
      zone.innerHTML = `<div class="choices two"><button class="choice" data-v="1">Vrai</button><button class="choice" data-v="0">Faux</button></div>`;
      zone.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        const v = b.dataset.v === "1";
        answer({ ok: v === q.reponse, mine: name(v), good: name(q.reponse), why: q.why });
      });
    },
    image(zone, q, answer) {
      let names;
      if (q.image === "atmosphere") {
        names = Object.fromEntries(Art.LAYERS.map(l => [l[0], l[1]]));
        zone.innerHTML = `<div class="atmo"><p class="axis">Espace</p>${Art.LAYERS.map(l => `<button class="layer" data-k="${l[0]}" style="--bg:${l[3]}"><b>${l[1]}</b><small>${l[2]}</small><em>${l[4]}</em></button>`).join("")}<p class="ground">Sol</p></div>`;
      } else {
        names = Object.fromEntries(Art.UVRAYS.map(r => [r[0], r[1]]));
        zone.innerHTML = `<div class="sky"><div class="sunbar">Soleil</div><div class="beams">${shuffle(Art.UVRAYS).map(r => `<button class="beam ${r[0]}" data-k="${r[0]}" aria-label="${r[1]}"><i></i><span>${r[1]}</span></button>`).join("")}</div><div class="soil">Sol</div></div>`;
      }
      zone.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
        const k = b.dataset.k;
        answer({ ok: k === q.cible, mine: names[k], good: names[q.cible], why: q.why[k] });
      });
    },
    assoc(zone, q, answer) {
      const rights = shuffle(q.paires.map((p, i) => i));
      zone.innerHTML = `<div class="assoc">${q.paires.map((p, i) => `<label for="as${i}"><b>${p[0]}</b>
          <select id="as${i}" data-i="${i}"><option value="">Choisis…</option>${rights.map(j => `<option value="${j}">${q.paires[j][1]}</option>`).join("")}</select></label>`).join("")}</div>
        <button class="btn" id="check" disabled>Valider mes associations</button>`;
      const sels = [...zone.querySelectorAll("select")];
      sels.forEach(s => s.onchange = () => zone.querySelector("#check").disabled = sels.some(x => x.value === ""));
      zone.querySelector("#check").onclick = () => {
        const wrong = sels.filter(s => s.value !== s.dataset.i);
        const line = (i, j) => `${q.paires[i][0]} → ${q.paires[j][1]}`;
        answer({
          ok: !wrong.length,
          mine: sels.map(s => line(+s.dataset.i, +s.value)),
          good: q.paires.map((p, i) => line(i, i)),
          why: wrong.map(s => `${q.paires[s.dataset.i][0]} ne correspond pas à « ${q.paires[s.value][1]} ». ${q.paires[s.dataset.i][2]}`)
        });
      };
    },
    ordre(zone, q, answer) {
      let order = shuffle(q.items.map((x, i) => i));
      if (order.every((v, i) => v === i)) order.reverse();
      const draw = () => {
        zone.innerHTML = `<ol class="order">${order.map((v, i) => `<li><span class="pos">${i + 1}</span><span class="txt">${q.items[v][0]}</span>
            <span class="moves"><button data-i="${i}" data-d="-1" aria-label="Monter : ${esc(q.items[v][0])}" ${i === 0 ? "disabled" : ""}>▲</button><button data-i="${i}" data-d="1" aria-label="Descendre : ${esc(q.items[v][0])}" ${i === order.length - 1 ? "disabled" : ""}>▼</button></span></li>`).join("")}</ol>
          <button class="btn" id="check">Valider cet ordre</button>`;
        zone.querySelectorAll(".moves button").forEach(b => b.onclick = () => {
          const i = +b.dataset.i, j = i + +b.dataset.d;
          [order[i], order[j]] = [order[j], order[i]];
          draw();
        });
        zone.querySelector("#check").onclick = () => answer({
          ok: order.every((v, i) => v === i),
          mine: order.map((v, i) => `${i + 1}. ${q.items[v][0]}`),
          good: q.items.map((x, i) => `${i + 1}. ${x[0]}`),
          why: order.map((v, i) => v === i ? null : `« ${q.items[v][0]} » n'est pas en position ${i + 1} mais ${v + 1}. ${q.items[v][1]}`).filter(Boolean)
        });
      };
      draw();
    }
  };

  /* ---------- Correction : toujours affichée avant de continuer ---------- */
  function correction(q, res, gain, bonus, already, secondChance, pays, next) {
    const block = v => Array.isArray(v) ? `<ul>${v.map(x => `<li>${x}</li>`).join("")}</ul>` : `<p>${v}</p>`;
    const dlg = document.createElement("div");
    dlg.className = "correction " + (res.ok ? "good" : "bad");
    dlg.setAttribute("role", "dialog");
    dlg.setAttribute("aria-modal", "true");
    dlg.setAttribute("aria-labelledby", "c-title");
    dlg.innerHTML = `<div class="sheet">
      <h2 id="c-title" tabindex="-1">${res.ok ? "BRAVO, BONNE RÉPONSE !" : "OUPS, CE N'EST PAS LA BONNE RÉPONSE !"}</h2>
      <p class="gain">${already ? "Révision : pas de nouveaux points." : res.ok ? `+${gain} points${bonus ? ` et +${bonus} de bonus rapidité` : ""}` : "0 point, aucune pénalité."}</p>
      ${res.ok
        ? `<h3>La bonne réponse</h3>${block(res.good)}<h3>Explication</h3><p>${q.explain}</p>`
        : `<h3>Ta réponse</h3>${block(res.mine)}<h3>La bonne réponse</h3>${block(res.good)}
           <h3>Pourquoi ta réponse est fausse</h3>${block(res.why)}
           <h3>Pourquoi la bonne réponse est correcte</h3><p>${q.explain}</p>
           <p class="anecdote"><b>Le savais-tu ?</b> ${q.fact}</p>`}
      ${secondChance ? `<p class="note">Ensuite : une question similaire pour ${pays ? "gagner " + BAREME.secondeChance + " points" : "t'entraîner"}.</p>` : ""}
      <button class="btn big" id="cont">${res.ok ? "CONTINUER" : "J'AI COMPRIS, CONTINUER"}</button>
    </div>`;
    app.querySelector(".screen").inert = true;
    bar.inert = true;
    app.appendChild(dlg);
    dlg.querySelector("#c-title").focus({ preventScroll: true });
    dlg.querySelector("#cont").onclick = () => { bar.inert = false; next(); };
  }

  /* ---------- Fin de mission et victoire ---------- */
  function complete(m) {
    const p = me();
    const first = !p.done[m.id];
    p.done[m.id] = 1; p.step[m.id] = 0; Store.save();
    if (first) addPoints(BAREME.mission);
    if (m.id === 5) return victory(first);
    show(`<div class="win">
        <p class="kicker">Mission ${m.id} terminée</p>
        <div class="award">${Art.badge(m.badge.icone, m.couleur)}</div>
        <h2>${first ? "Badge débloqué" : "Mission révisée"} : ${m.badge.nom}</h2>
        <p class="gain">${first ? `+${BAREME.mission} points de mission` : "Les points de cette mission étaient déjà acquis."}</p>
        <ul class="facts">${m.acquis.map(a => `<li>${a}</li>`).join("")}</ul>
        <div class="actions">
          <button class="btn big" id="next">Mission suivante</button>
          <button class="btn ghost" id="again">Recommencer cette mission</button>
          <button class="btn ghost" id="back">Carte</button>
        </div>
      </div>`, m.id, "narrow");
    confetti();
    $("#next").onclick = () => briefing(MISSIONS[m.id]);
    $("#again").onclick = () => briefing(m);
    $("#back").onclick = map;
  }
  function victory() {
    const p = me();
    const all = MISSIONS.flatMap(m => m.questions);
    const good = all.filter(q => p.answers[q.id] && p.answers[q.id].ok).length;
    const saved = all.filter(q => p.answers[q.id] && p.answers[q.id].second).length;
    const m5 = MISSIONS[4];
    show(`<div class="win">
        <p class="kicker">Mission accomplie</p>
        <div class="award">${Art.badge(m5.badge.icone, m5.couleur)}</div>
        <h2>Bravo ${esc(p.pseudo)}, tu es Gardien de l'ozone !</h2>
        <dl class="stats">
          <div><dt>Score total</dt><dd>${p.score}</dd></div>
          <div><dt>Bonnes réponses au 1er essai</dt><dd>${good}/${all.length}</dd></div>
          <div><dt>Secondes chances réussies</dt><dd>${saved}</dd></div>
          <div><dt>Niveau</dt><dd>${level(p.score)}</dd></div>
        </dl>
        <h3>Tes connaissances acquises</h3>
        <ul class="facts">${MISSIONS.flatMap(m => m.acquis).map(a => `<li>${a}</li>`).join("")}</ul>
        <ul class="badges">${MISSIONS.map(m => `<li>${Art.badge(m.badge.icone, m.couleur)}<span>${m.badge.nom}</span></li>`).join("")}</ul>
        <div class="actions">
          <button class="btn big" id="rank">Voir le classement</button>
          <button class="btn ghost" id="back">Rejouer une mission</button>
        </div>
      </div>`, 5, "narrow");
    confetti();
    $("#rank").onclick = ranking;
    $("#back").onclick = map;
  }
  function confetti() {
    const c = document.createElement("div");
    c.className = "confetti"; c.setAttribute("aria-hidden", "true");
    const colors = ["#38e1d6", "#b58cff", "#5ee08a", "#ffc857", "#ff7ad9"];
    c.innerHTML = Array.from({ length: 60 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${colors[i % 5]};animation-delay:${Math.random() * .8}s;animation-duration:${2 + Math.random() * 2}s"></i>`).join("");
    app.appendChild(c);
    setTimeout(() => c.remove(), 5000);
  }

  /* ---------- Classement individuel ---------- */
  async function ranking() {
    const local = Store.players().map(p => ({ pseudo: p.pseudo, avatar: p.avatar, score: p.score, badges: doneCount(p), mine: p === me() }));
    const table = rows => rows.length ? `<div class="scroll"><table class="ranking"><thead><tr><th>Rang</th><th>Agent</th><th>Badges</th><th>Score</th></tr></thead><tbody>
      ${[...rows].sort((a, b) => b.score - a.score).map((r, i) => `<tr class="${r.mine ? "mine" : ""}"><td>${i + 1}</td><td><span class="who-cell">${Art.avatar(r.avatar)}${esc(r.pseudo)}</span></td><td>${+r.badges || 0}/5</td><td>${+r.score || 0}</td></tr>`).join("")}
      </tbody></table></div>` : `<p>Aucun agent pour l'instant. Crée un profil pour apparaître ici.</p>`;
    show(`<h2>Classement individuel</h2>
      <p class="note" id="scope">${Store.online() ? "Chargement du classement en ligne…" : "Classement de cet appareil uniquement : les scores ne sont pas partagés avec d'autres appareils."}</p>
      <div id="rows">${table(local)}</div>`, 0, "narrow");
    if (!Store.online()) return;
    const scope = $("#scope"), rows = $("#rows");
    try {
      await Store.push(me());
      const list = await Store.top();
      scope.textContent = "Classement en ligne, partagé entre tous les appareils (50 meilleurs).";
      const p = me();
      rows.innerHTML = table(list.map(r => ({ ...r, mine: p && r.pseudo === p.pseudo && r.score === p.score })));
    } catch (e) {
      scope.textContent = "Classement en ligne inaccessible. Voici les scores de cet appareil uniquement.";
    }
  }

  home();
})();

/* Activités sans points : mini-jeu des UV et enquête. */
const Games = (() => {
  let raf = 0;
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  /* Le joueur EST la couche d'ozone : il absorbe les UV-B et UV-C, et laisse filer les UV-A. */
  function uv(root, finish) {
    const GOAL = 12;
    root.innerHTML = `
      <h2>Deviens la couche d'ozone</h2>
      <p>Touche les <b class="c-uvb">UV-B</b> et les <b class="c-uvc">UV-C</b> pour les absorber. Laisse passer les <b class="c-uva">UV-A</b> : en réalité, la majorité traverse l'atmosphère.</p>
      <div class="hud-game"><span>Absorbés : <b id="g-hit">0</b>/${GOAL}</span><span>Santé de la Terre : <b id="g-life">♥♥♥♥♥</b></span></div>
      <div class="arena"><canvas id="g-canvas" aria-label="Mini-jeu : touche les rayons UV-B et UV-C"></canvas>
        <div class="arena-msg" id="g-msg"><p>Absorbe ${GOAL} rayons dangereux.</p><button class="btn" id="g-start">Lancer le bouclier</button></div></div>
      <button class="btn ghost" id="g-skip">Passer le mini-jeu</button>`;
    const cv = root.querySelector("#g-canvas"), ctx = cv.getContext("2d"), msg = root.querySelector("#g-msg");
    const W = 600, H = 460;
    cv.width = W; cv.height = H;
    const TYPES = { uva: ["UV-A", "#ffd166"], uvb: ["UV-B", "#ff7ad9"], uvc: ["UV-C", "#b58cff"] };
    let rays, bursts, hit, life, last, wait, count;

    const hud = () => {
      root.querySelector("#g-hit").textContent = hit;
      root.querySelector("#g-life").textContent = "♥".repeat(life) + "♡".repeat(5 - life);
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = "#ffcf5a"; ctx.beginPath(); ctx.arc(W / 2, -95, 140, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(77,255,210,.22)"; ctx.fillRect(0, H - 135, W, 45);
      ctx.fillStyle = "#bffff0"; ctx.font = "16px sans-serif"; ctx.textAlign = "left"; ctx.fillText("couche d'ozone", 10, H - 108);
      ctx.fillStyle = "#1d63c9"; ctx.beginPath(); ctx.arc(W / 2, H + 620, 680, 0, 7); ctx.fill();
      rays.forEach(r => {
        const [label, color] = TYPES[r.t];
        ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(r.x, r.y - 75); ctx.lineTo(r.x, r.y - 28); ctx.stroke();
        ctx.fillStyle = color; ctx.beginPath(); ctx.arc(r.x, r.y, 31, 0, 7); ctx.fill();
        ctx.fillStyle = "#0a1030"; ctx.font = "bold 18px sans-serif"; ctx.textAlign = "center"; ctx.fillText(label, r.x, r.y + 6);
      });
      bursts.forEach(b => {
        ctx.strokeStyle = `rgba(255,255,255,${b.a})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(b.x, b.y, 70 - b.a * 40, 0, 7); ctx.stroke();
      });
    };
    const end = won => {
      stop(); msg.hidden = false;
      msg.innerHTML = won
        ? `<h3>Bouclier activé !</h3><p>Tu as fait le travail de l'ozone : arrêter les UV les plus dangereux. Une partie des UV atteint quand même le sol.</p><button class="btn" id="g-next">Passer aux questions</button>`
        : `<h3>La Terre a trop reçu d'UV</h3><p>Vise les rayons roses et violets.</p><button class="btn" id="g-start">Réessayer</button>`;
      if (won) msg.querySelector("#g-next").onclick = finish;
      else msg.querySelector("#g-start").onclick = start;
    };
    const loop = now => {
      if (!document.body.contains(cv)) return stop();
      const dt = Math.min((now - last) / 1000, 0.05); last = now; wait -= dt;
      if (wait <= 0) {
        const t = ["uvb", "uvc", "uva", "uvb", "uvc"][count++ % 5];
        rays.push({ t, x: 45 + Math.random() * (W - 90), y: 20, v: 75 + hit * 4 });
        wait = 0.95;
      }
      rays.forEach(r => r.y += r.v * dt);
      rays = rays.filter(r => {
        if (r.y < H - 55) return true;
        if (r.t !== "uva") life = Math.max(0, life - 1);
        hud(); return false;
      });
      bursts.forEach(b => b.a -= dt * 2.5);
      bursts = bursts.filter(b => b.a > 0);
      draw();
      if (life <= 0) return end(false);
      if (hit >= GOAL) return end(true);
      raf = requestAnimationFrame(loop);
    };
    function start() {
      stop(); rays = []; bursts = []; hit = 0; life = 5; wait = 0; count = 0; hud(); msg.hidden = true;
      last = performance.now(); raf = requestAnimationFrame(loop);
    }
    cv.onpointerdown = e => {
      if (!raf) return;
      const b = cv.getBoundingClientRect();
      const x = (e.clientX - b.left) * W / b.width, y = (e.clientY - b.top) * H / b.height;
      const i = rays.findIndex(r => Math.hypot(r.x - x, r.y - y) < 48);
      if (i < 0) return;
      const r = rays.splice(i, 1)[0];
      if (r.t === "uva") life = Math.max(0, life - 1); else { hit++; bursts.push({ x: r.x, y: r.y, a: 1 }); }
      hud();
    };
    rays = []; bursts = []; draw();
    root.querySelector("#g-start").onclick = start;
    root.querySelector("#g-skip").onclick = () => { stop(); finish(); };
  }

  function enquete(root, indices, finish) {
    const found = new Set();
    root.innerHTML = `
      <h2>Dossier : qui détruit l'ozone ?</h2>
      <p>Inspecte les quatre pièces du laboratoire pour réunir les indices.</p>
      <p class="count" id="e-count" aria-live="polite">Indices trouvés : 0/${indices.length}</p>
      <div class="clues">${indices.map((c, i) => `<button class="clue" data-i="${i}"><span class="clue-icon">${c.icone}</span><b>${c.lieu}</b><span class="clue-text">Toucher pour inspecter</span></button>`).join("")}</div>
      <button class="btn" id="e-next" disabled>Interroger le suspect</button>`;
    root.querySelectorAll(".clue").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      found.add(i); b.classList.add("open"); b.querySelector(".clue-text").textContent = indices[i].texte;
      root.querySelector("#e-count").textContent = `Indices trouvés : ${found.size}/${indices.length}`;
      root.querySelector("#e-next").disabled = found.size < indices.length;
    });
    root.querySelector("#e-next").onclick = finish;
  }

  return { uv, enquete, stop };
})();

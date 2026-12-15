/* Illustrations dessinées en SVG : avatars, badges, Terre, schémas. */
const Art = (() => {
  const AVATARS = [
    { nom: "Astronaute", bg: "#2b4a9b" }, { nom: "Robot", bg: "#0f7c7a" }, { nom: "Chouette", bg: "#6b3fa8" },
    { nom: "Renard", bg: "#14532d" }, { nom: "Alien", bg: "#3b2a7a" }, { nom: "Manchot", bg: "#1b7fa8" }
  ];
  const eyes = (y, dx, r, c = "#0a1030") => `<circle cx="${50-dx}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${50+dx}" cy="${y}" r="${r}" fill="${c}"/>`;
  const smile = y => `<path d="M42 ${y}q8 7 16 0" fill="none" stroke="#0a1030" stroke-width="3" stroke-linecap="round"/>`;
  const faces = [
    `<circle cx="50" cy="50" r="33" fill="#eef4ff"/><rect x="27" y="32" width="46" height="34" rx="16" fill="#ffd9b8"/>${eyes(47,10,3.5)}${smile(55)}<path d="M32 36q8-8 20-7" stroke="#fff" stroke-width="3" fill="none"/>`,
    `<path d="M50 14v12" stroke="#cfe9ff" stroke-width="4"/><circle cx="50" cy="14" r="5" fill="#ffc857"/><rect x="22" y="26" width="56" height="48" rx="12" fill="#cfe9ff"/>${eyes(46,12,7,"#0f7c7a")}<rect x="36" y="60" width="28" height="6" rx="3" fill="#0a1030"/>`,
    `<path d="M20 22l18 8h24l18-8-4 30a26 28 0 0 1-52 0z" fill="#c9a06a"/>${eyes(46,13,12,"#fff")}${eyes(46,13,5)}<path d="M45 58h10l-5 10z" fill="#ffc857"/>`,
    `<path d="M16 20l24 12h20l24-12-6 36-28 28-28-28z" fill="#f08a3c"/><path d="M26 56l24 28 24-28q-14-6-24 8-10-14-24-8z" fill="#fff4e6"/>${eyes(48,13,4)}<circle cx="50" cy="76" r="5" fill="#0a1030"/>`,
    `<path d="M50 14C24 14 18 38 26 54c6 13 16 28 24 28s18-15 24-28c8-16 2-40-24-40z" fill="#7ee89a"/><ellipse cx="38" cy="46" rx="8" ry="12" transform="rotate(-30 38 46)" fill="#0a1030"/><ellipse cx="62" cy="46" rx="8" ry="12" transform="rotate(30 62 46)" fill="#0a1030"/>${smile(66)}`,
    `<ellipse cx="50" cy="52" rx="30" ry="34" fill="#101a3d"/><path d="M50 34c-8-9-22-3-20 11 1 16 10 34 20 34s19-18 20-34c2-14-12-20-20-11z" fill="#fff"/>${eyes(47,10,4)}<path d="M42 56h16l-8 9z" fill="#ffb03a"/>`
  ];
  const avatar = (i, cls = "") => {
    i = Math.abs(parseInt(i, 10) || 0) % AVATARS.length;
    return `<svg class="avatar ${cls}" viewBox="0 0 100 100" role="img" aria-label="${AVATARS[i].nom}"><circle cx="50" cy="50" r="50" fill="${AVATARS[i].bg}"/>${faces[i]}</svg>`;
  };

  const ICONS = {
    layers: `<path d="M50 24l28 13-28 13-28-13zM22 50l28 13 28-13M22 63l28 13 28-13"/>`,
    sun: `<circle cx="50" cy="50" r="13"/><path d="M50 22v8M50 70v8M22 50h8M70 50h8M30 30l6 6M64 64l6 6M70 30l-6 6M36 64l-6 6"/>`,
    search: `<circle cx="44" cy="44" r="18"/><path d="M58 58l17 17"/>`,
    shield: `<path d="M50 21l26 9v20c0 16-12 25-26 30-14-5-26-14-26-30V30zM38 50l9 9 17-18"/>`,
    star: `<path d="M50 22l8 18 20 2-15 14 4 20-17-10-17 10 4-20-15-14 20-2z"/>`
  };
  const badge = (icon, color, locked) =>
    `<svg class="medal${locked ? " locked" : ""}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 3l41 23v48L50 97 9 74V26z" fill="#101a45" stroke="${locked ? "#4a5580" : color}" stroke-width="5"/><g fill="none" stroke="${locked ? "#4a5580" : color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${ICONS[icon]}</g></svg>`;

  const earth = () => `
  <svg class="earth" viewBox="0 0 440 440" role="img" aria-label="La Terre, son atmosphère et la couche d'ozone qui arrête des rayons ultraviolets">
    <defs>
      <radialGradient id="sea" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#5fc8ff"/><stop offset=".55" stop-color="#1d63c9"/><stop offset="1" stop-color="#0a1f5c"/></radialGradient>
      <radialGradient id="air"><stop offset=".62" stop-color="#3fd9ff" stop-opacity=".55"/><stop offset=".78" stop-color="#7a5cff" stop-opacity=".22"/><stop offset="1" stop-color="#7a5cff" stop-opacity="0"/></radialGradient>
      <clipPath id="globe"><circle cx="220" cy="230" r="125"/></clipPath>
    </defs>
    <circle cx="220" cy="230" r="205" fill="url(#air)"/>
    <circle cx="220" cy="230" r="125" fill="url(#sea)"/>
    <g clip-path="url(#globe)" fill="#46c98b">
      <path d="M120 160q30-45 80-40 20 20-5 35t-5 35q-5 25-35 20t-25 20q-30-30-10-70z"/>
      <path d="M205 245q35-20 55 5t30 20q0 40-35 55-15 40-30 20t-5-45q-35-20-15-55z"/>
      <path d="M270 130q40 0 70 50-25 25-40 5t-35-10q-20-30 5-45z"/>
      <path d="M120 340q100-30 200 0l-20 30H140z" fill="#e9f7ff"/>
      <circle cx="290" cy="290" r="150" fill="#040a2a" opacity=".32"/>
    </g>
    <circle class="ozone-ring" cx="220" cy="230" r="162" fill="none" stroke="#4dffd2" stroke-width="9"/>
    <circle cx="220" cy="230" r="162" fill="none" stroke="#d6fff5" stroke-width="1.5" stroke-dasharray="3 11"/>
    <g class="rays" stroke="#d99bff" stroke-width="5" stroke-linecap="round" fill="none">
      <path d="M10 20L103 100"/><path d="M0 120L66 150"/><path d="M110 0L151 72"/>
    </g>
    <g fill="#fff"><circle class="spark" cx="105" cy="102" r="7"/><circle class="spark" cx="68" cy="152" r="6"/><circle class="spark" cx="152" cy="75" r="6"/></g>
  </svg>`;

  /* Schéma cliquable de l'atmosphère (du haut vers le bas) */
  const LAYERS = [
    ["exo", "Exosphère", "au-delà d'environ 600 km", "#0b1030", "🛰️"],
    ["thermo", "Thermosphère", "environ 85 à 600 km", "#1d1650", "aurores"],
    ["meso", "Mésosphère", "environ 50 à 85 km", "#34227a", "météores ☄️"],
    ["strato", "Stratosphère", "environ 12 à 50 km", "#1b5fae", "ballon-sonde 🎈"],
    ["tropo", "Troposphère", "du sol à environ 12 km", "#3aa7d8", "nuages ☁️ avions ✈️"]
  ];
  const UVRAYS = [["uva", "UV-A"], ["uvb", "UV-B"], ["uvc", "UV-C"], ["vis", "Lumière visible"]];

  return { AVATARS, avatar, badge, earth, LAYERS, UVRAYS };
})();

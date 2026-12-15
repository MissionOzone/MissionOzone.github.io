/* Filtre de pseudos : refuse les mots grossiers, les numéros, les adresses mail et les liens.
   Les listes sont modifiables. La même liste existe dans supabase.sql (fonction pseudo_ok). */
const Moderation = (() => {
  const STRONG = ["bastard", "batard", "bitch", "bougnoule", "conard", "conase", "encule", "enculer", "fuck", "gouine", "hitler", "merde", "nibard", "niga", "pedophile", "porn", "putain", "salaud", "salopard", "salope", "shit", "tapete", "youpin"];
  const TOKENS = ["atarde", "bite", "chate", "cock", "con", "cone", "cones", "cons", "couile", "couiles", "cul", "debile", "dick", "fdp", "gogol", "mongol", "nazi", "nazis", "negro", "nichon", "nichons", "nique", "niquer", "ntm", "pd", "pede", "pedo", "penis", "pusy", "pute", "putes", "rape", "retard", "retarde", "sex", "sexe", "slut", "suicide", "teub", "triso", "vagin", "viol", "violer", "whore", "zob"];
  const squash = s => s.replace(/(.)\1+/g, "$1");
  const base = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const leet = s => s.replace(/[013457@$]/g, c => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", "@": "a", "$": "s" })[c]);
  function bad(text) {
    const b = base(text);
    return [b, leet(b)].some(v => {
      const collapsed = squash(v.replace(/[^a-z]/g, ""));
      if (STRONG.some(w => collapsed.includes(w))) return true;
      return v.split(/[^a-z]+/).filter(Boolean).some(t => TOKENS.includes(squash(t)));
    });
  }
  function check(name) {
    if (name.length < 2) return "Écris un pseudo d'au moins 2 caractères.";
    if (!/^[\p{L}\p{N} _.'-]+$/u.test(name)) return "Utilise seulement des lettres, des chiffres, des espaces, _ . ' ou -.";
    if (/@|https?|www|\.(com|fr|net|org)\b/i.test(name) || /\d{6,}/.test(name.replace(/[\s.\-_]/g, "")))
      return "Pas de numéro de téléphone, d'adresse mail ou de lien dans le pseudo.";
    if (bad(name)) return "Ce pseudo n'est pas autorisé. Choisis-en un autre, gentil et sans vrai nom de famille.";
    return "";
  }
  return { check };
})();

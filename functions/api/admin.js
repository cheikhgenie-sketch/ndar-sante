// Ndar Santé : lecture et enregistrement des données de l'espace administrateur.
// Protégé par le code ADMIN_PASSWORD (variable secrète du projet Cloudflare Pages).
// Stockage : espace KV relié au projet sous le nom NDS (clé "data", sauvegardes "sauvegarde:<date>" gardées 90 jours).

const J = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});

async function same(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b))
  ]);
  const p = new Uint8Array(x), q = new Uint8Array(y);
  let r = 0;
  for (let i = 0; i < p.length; i++) r |= p[i] ^ q[i];
  return r === 0;
}

async function guard(request, env) {
  if (!env.NDS) return J({ erreur: "Le stockage n'est pas encore relié au site (NDS)." }, 503);
  if (!env.ADMIN_PASSWORD) return J({ erreur: "Le code administrateur n'est pas encore choisi (ADMIN_PASSWORD)." }, 503);
  const code = request.headers.get("x-admin-code") || "";
  if (!(await same(code, env.ADMIN_PASSWORD))) {
    await new Promise(r => setTimeout(r, 1000));
    return J({ erreur: "Code incorrect." }, 401);
  }
  return null;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const TYPES = ["ph", "ho", "cl", "ca", "la", "de", "po"];
const ZONES = ["I", "1", "2", "3", "S", "N", "X", "E"];
// Textes courts, sans < ni > (ils sont affichés tels quels dans le site)
const str = (x, n) => typeof x === "string" && x.length <= n && !/[<>`]/.test(x);

function check(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return "Format inconnu.";
  if (d.cal !== undefined) {
    if (!Array.isArray(d.cal) || d.cal.length > 200) return "Calendrier invalide.";
    for (const w of d.cal) {
      if (!w || !DATE.test(w.from) || !DATE.test(w.to) || w.to <= w.from) return "Une semaine de garde a des dates invalides.";
      if (!Array.isArray(w.ids) || w.ids.length > 4 || !w.ids.every(i => str(i, 120))) return "Une semaine de garde a des pharmacies invalides.";
    }
  }
  if (d.calDel !== undefined && (!Array.isArray(d.calDel) || !d.calDel.every(f => DATE.test(f)))) return "Liste de semaines supprimées invalide.";
  if (d.appel !== undefined) {
    if (typeof d.appel !== "object" || Array.isArray(d.appel)) return "Confirmations invalides.";
    for (const [k, v] of Object.entries(d.appel)) if (!DATE.test(k) || !DATE.test(v)) return "Une confirmation par appel est invalide.";
  }
  if (d.etab !== undefined) {
    if (typeof d.etab !== "object" || Array.isArray(d.etab) || Object.keys(d.etab).length > 500) return "Établissements invalides.";
    for (const [name, e] of Object.entries(d.etab)) {
      if (!str(name, 120) || !name.trim()) return "Un nom d'établissement est invalide.";
      if (!e || typeof e !== "object") return "Fiche invalide : " + name;
      if (e.type !== undefined && !TYPES.includes(e.type)) return "Type invalide : " + name;
      if (e.z !== undefined && !ZONES.includes(e.z)) return "Zone invalide : " + name;
      for (const k of ["q", "tel", "h"]) if (e[k] !== undefined && !str(e[k], 200)) return "Champ trop long : " + name;
      if (e.alt !== undefined && (!Array.isArray(e.alt) || e.alt.length > 6 || !e.alt.every(x => str(x, 40)))) return "Autres numéros invalides : " + name;
      for (const k of ["lat", "lon"]) if (e[k] !== undefined && e[k] !== null && (typeof e[k] !== "number" || !isFinite(e[k]))) return "Position invalide : " + name;
      if (typeof e.lat === "number" && (e.lat < 15.8 || e.lat > 16.3 || e.lon < -16.7 || e.lon > -16.2)) return "Position hors de Saint-Louis : " + name;
    }
  }
  return null;
}

export async function onRequestGet({ request, env }) {
  const g = await guard(request, env);
  if (g) return g;
  const d = await env.NDS.get("data");
  return J({ data: d ? JSON.parse(d) : {} });
}

export async function onRequestPost({ request, env }) {
  const g = await guard(request, env);
  if (g) return g;
  const txt = await request.text();
  if (txt.length > 300000) return J({ erreur: "Données trop volumineuses." }, 413);
  let d;
  try { d = JSON.parse(txt); } catch (e) { return J({ erreur: "Données illisibles." }, 400); }
  const err = check(d);
  if (err) return J({ erreur: err }, 400);
  const keep = { v: 1, cal: d.cal || [], calDel: d.calDel || [], appel: d.appel || {}, etab: d.etab || {}, maj: new Date().toISOString() };
  const old = await env.NDS.get("data");
  if (old) await env.NDS.put("sauvegarde:" + Date.now(), old, { expirationTtl: 60 * 60 * 24 * 90 });
  await env.NDS.put("data", JSON.stringify(keep));
  return J({ ok: true, maj: keep.maj });
}

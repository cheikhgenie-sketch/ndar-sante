// Ndar Santé : avis des visiteurs (note de 1 à 5 et commentaire facultatif, anonymes).
// POST : un visiteur envoie son avis (3 envois au plus par jour et par connexion).
// GET / DELETE : réservés à l'espace administrateur (code ADMIN_PASSWORD).
// Stockage : KV NDS, une clé "avis:<date>-<hasard>" par avis, contenu dans les métadonnées.

const J = (o, s = 200) => new Response(JSON.stringify(o), {
  status: s,
  headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }
});
const enc = new TextEncoder();
const hex = async t => [...new Uint8Array(await crypto.subtle.digest("SHA-256", enc.encode(t)))].map(b => b.toString(16).padStart(2, "0")).join("");

async function admin(request, env) {
  if (!env.NDS) return J({ erreur: "Le stockage n'est pas encore relié au site (NDS)." }, 503);
  if (!env.ADMIN_PASSWORD) return J({ erreur: "Le code administrateur n'est pas encore choisi (ADMIN_PASSWORD)." }, 503);
  const code = request.headers.get("x-admin-code") || "";
  if ((await hex(code)) !== (await hex(env.ADMIN_PASSWORD))) {
    await new Promise(r => setTimeout(r, 1000));
    return J({ erreur: "Code incorrect." }, 401);
  }
  return null;
}

export async function onRequestPost({ request, env }) {
  if (!env.NDS) return J({ erreur: "indisponible" }, 503);
  const txt = await request.text();
  if (txt.length > 4000) return J({ erreur: "trop long" }, 413);
  let d;
  try { d = JSON.parse(txt); } catch (e) { return J({ erreur: "illisible" }, 400); }
  const n = d && d.n, c = typeof d.c === "string" ? d.c.replace(/[\u0000-\u0008\u000b-\u001f]/g, "").trim().slice(0, 300) : "";
  const l = ["fr", "wo", "en", "ar"].includes(d && d.l) ? d.l : "fr";
  if (!Number.isInteger(n) || n < 1 || n > 5) return J({ erreur: "note invalide" }, 400);
  // Limite : 3 avis par jour et par adresse (l'adresse n'est pas gardée, seulement une empreinte du jour)
  const day = new Date().toISOString().slice(0, 10);
  const lim = "lim:" + (await hex((request.headers.get("cf-connecting-ip") || "?") + day)).slice(0, 32);
  const k = parseInt((await env.NDS.get(lim)) || "0", 10);
  if (k >= 3) return J({ erreur: "trop d'envois aujourd'hui" }, 429);
  await env.NDS.put(lim, String(k + 1), { expirationTtl: 60 * 60 * 48 });
  const when = new Date().toISOString();
  await env.NDS.put("avis:" + when + "-" + Math.random().toString(36).slice(2, 8), "1", { metadata: { n, c, l, d: when } });
  return J({ ok: true });
}

export async function onRequestGet({ request, env }) {
  const g = await admin(request, env);
  if (g) return g;
  const out = [];
  let cursor;
  do {
    const r = await env.NDS.list({ prefix: "avis:", cursor, limit: 1000 });
    for (const x of r.keys) if (x.metadata) out.push({ id: x.name, ...x.metadata });
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor && out.length < 5000);
  out.sort((a, b) => (a.d < b.d ? 1 : -1));
  return J({ avis: out });
}

export async function onRequestDelete({ request, env }) {
  const g = await admin(request, env);
  if (g) return g;
  const id = new URL(request.url).searchParams.get("id") || "";
  if (!/^avis:[0-9TZ:.\-]+-[a-z0-9]{1,8}$/.test(id)) return J({ erreur: "identifiant invalide" }, 400);
  await env.NDS.delete(id);
  return J({ ok: true });
}

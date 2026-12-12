// Ndar Santé : données saisies dans l'espace administrateur (/admin), lues par le site.
// Renvoie un petit script : window.ND_ADMIN = {...} (ou null s'il n'y a rien).
export async function onRequestGet({ env }) {
  let d = null;
  try { d = env.NDS ? await env.NDS.get("data") : null; } catch (e) { d = null; }
  return new Response("window.ND_ADMIN=" + (d || "null") + ";\n", {
    headers: {
      "content-type": "application/javascript; charset=utf-8",
      "cache-control": "no-cache",
      "x-content-type-options": "nosniff"
    }
  });
}

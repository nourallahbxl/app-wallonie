// Remplace les positions approximatives par celles d'OpenStreetMap. Une requête toutes les 1,5 s, une seule fois par fiche.
import fs from 'node:fs';
const F = new URL('../src/donnees/fiches.json', import.meta.url), fs_ = JSON.parse(fs.readFileSync(F)), vus = {};
const UA = `djosef-agenda/1.0 (+https://github.com/${process.env.GITHUB_REPOSITORY || 'projet-local'})`; let ok = 0;
// Requête structurée : « Place du Marché » existe dans plusieurs communes.
const requete = a => { const m = a.match(/^(.*), (\d{4}) (.+)$/); return new URLSearchParams(m ? { street: m[1].replace(/^(.*?) (\d+\w?)$/, '$2 $1'), postalcode: m[2], city: m[3] } : { q: a }); };
for (const l of fs_.filter(l => l.approx)) {
  try {
    if (!(l.adresse in vus)) { const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=be&viewbox=5.40,50.75,5.75,50.53&bounded=1&' + requete(l.adresse), { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(15000) }); if (!r.ok) throw new Error(r.status); vus[l.adresse] = (await r.json())[0] ?? null; await new Promise(r => setTimeout(r, 1500)); }
    const p = vus[l.adresse]; if (!p) { console.log('introuvable :', l.nom, l.adresse); continue; }
    if (Math.hypot((p.lon - l.lng) * 70.7, (p.lat - l.lat) * 111.2) > 3) { console.log('trop loin, à vérifier :', l.nom); continue; }
    l.lng = +(+p.lon).toFixed(5); l.lat = +(+p.lat).toFixed(5); delete l.approx; ok++;
  } catch (e) { console.log('échec :', l.nom, e.message); }
}
fs.writeFileSync(F, JSON.stringify(fs_, null, 1) + '\n'); console.log(ok + ' position(s) corrigée(s)');

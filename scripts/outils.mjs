import fs from 'node:fs';
// Fonctions pures de la collecte : testées sans réseau.
export const norm = s => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', agrave: 'à', ccedil: 'ç', rsquo: '’', lsquo: '‘', ndash: '–', hellip: '…' };
export const texte = s => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m).replace(/\s+/g, ' ').trim();
/** Date et heure de Bruxelles, quel que soit le fuseau donné par la source. */
export function bruxelles(v) {
  const s = String(v ?? '').trim(), m = s.match(/^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?)?\s*(Z|[+-]\d{2}:?\d{2})?$/);
  if (!m) return null;
  if (!m[2]) return { jour: m[1], h: null };
  if (!m[3]) return { jour: m[1], h: m[2] === '00:00' ? null : m[2] };
  const d = new Date(`${m[1]}T${m[2]}:00${m[3]}`); if (isNaN(d)) return null;
  const p = Object.fromEntries(new Intl.DateTimeFormat('fr-BE', { timeZone: 'Europe/Brussels', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(d).map(x => [x.type, x.value]));
  const h = `${p.hour}:${p.minute}`; return { jour: `${p.year}-${p.month}-${p.day}`, h: h === '00:00' ? null : h };
}
const evenement = (titre, debut, fin, salle, adresse, url, prix) => { const d = bruxelles(debut), f = bruxelles(fin); return d && texte(titre) ? { titre: texte(titre), jour: d.jour, h: d.h, fin: f?.jour ?? d.jour, salle: texte(salle), adresse: texte(adresse), url: /^https?:\/\//.test(url ?? '') ? url : null, prix: texte(prix) || null } : null; };
export const lireTribe = j => (j.events ?? []).map(e => evenement(e.title, e.start_date, e.end_date, e.venue?.venue, [e.venue?.address, e.venue?.zip, e.venue?.city].filter(Boolean).join(' '), e.url, e.cost)).filter(Boolean);
export function lireJsonLd(html) {
  const sortie = [], voir = o => {
    if (Array.isArray(o)) return o.forEach(voir); if (!o || typeof o !== 'object') return;
    if ([o['@type']].flat().some(t => /Event$/.test(t ?? '')) && !/Cancelled|Postponed/.test(o.eventStatus ?? '')) {
      const l = [o.location].flat()[0] ?? {}, a = l.address, of = [o.offers].flat()[0];
      const e = evenement(o.name, o.startDate, o.endDate, typeof l === 'string' ? l : l.name, typeof a === 'string' ? a : [a?.streetAddress, a?.postalCode, a?.addressLocality].filter(Boolean).join(' '), o.url, of?.price ?? of?.lowPrice ? `Dès ${of.price ?? of.lowPrice} €` : ''); if (e) sortie.push(e);
    }
    for (const k of ['@graph', 'itemListElement', 'item', 'subEvent', 'event', 'events']) if (o[k]) voir(o[k]);
  };
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) { try { voir(JSON.parse(m[1])); } catch { /* bloc illisible : ignoré */ } }
  return sortie;
}
/** robots.txt : la règle la plus longue l'emporte. */
export function permis(robots, chemin, agent = 'djosef-agenda') {
  const gs = []; let g = null, lu = false;
  for (const l of robots.split(/\r?\n/)) { const m = l.replace(/#.*/, '').match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/); if (!m) continue; const k = m[1].toLowerCase(); if (k === 'user-agent') { if (!g || lu) { g = { a: [], r: [] }; gs.push(g); lu = false; } g.a.push(m[2].toLowerCase()); } else if (g && (k === 'allow' || k === 'disallow')) { lu = true; if (m[2]) g.r.push([k === 'allow', m[2]]); } }
  const nous = gs.filter(x => x.a.some(a => a !== '*' && agent.includes(a))), r = (nous.length ? nous : gs.filter(x => x.a.includes('*'))).flatMap(x => x.r);
  const ok = r.filter(([, p]) => new RegExp('^' + p.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')).test(chemin)).sort((a, b) => b[1].length - a[1].length || +b[0] - +a[0]);
  return ok.length ? ok[0][0] : true;
}
const PHRASES = { theatre: ['content', "Il y a du nouveau au théâtre. Ça te changera de ton divan."], concert: ['surpris', "Un spectacle que je viens de repérer. Regarde si c'est pour toi."] };
export const SALLES = JSON.parse(fs.readFileSync(new URL('./salles.json', import.meta.url))).map(x => ({ ...x, r: new RegExp(x.motif) }));
const FIXES = SALLES.map(x => x.fiche).filter(Boolean);
/** Ajoute les nouveautés aux fiches. Rien n'est inventé : lieu inconnu ou donnée douteuse = mis de côté avec la raison. */
export function fusionner(fiches, recus, auj, jours = 75) {
  const f = structuredClone(fiches), ajouts = [], cote = [], limite = new Date(new Date(auj + 'T12:00Z').getTime() + jours * 864e5).toISOString().slice(0, 10);
  const meme = (a, b) => { const x = norm(a), y = norm(b); return x === y || (Math.min(x.length, y.length) > 5 && (x.includes(y) || y.includes(x))); };
  for (const e of recus) {
    if (e.jour < auj || e.jour > limite) continue;
    const base = SALLES.find(x => x.r.test(norm(e.salle))) ?? (e.salle ? null : SALLES.find(x => x.r.test(norm(e.source)))), fixe = base?.fiche && f.find(l => l.id === base.fiche);
    const raison = !base ? `lieu inconnu : ${e.salle || 'non précisé'}` : e.fin > e.jour && (new Date(e.fin) - new Date(e.jour)) / 864e5 > 1 ? 'plusieurs jours, dates à préciser' : null;
    if (raison) { cote.push({ ...e, raison }); continue; }
    const deja = f.some(l => l.adresse === base.adresse && (l.seances ?? []).some(s => s.jour === e.jour && (meme(s.titre ?? l.nom, e.titre) || (s.h && s.h === e.h))));
    if (deja) continue;
    const s = { jour: e.jour, h: e.h, titre: e.titre, ...(e.prix ? { prix: e.prix } : {}), ...(e.url ? { lien: e.url } : {}), source: e.source };
    if (fixe?.seances) { fixe.seances.push(s); fixe.seances.sort((a, b) => a.jour.localeCompare(b.jour)); if (!fixe.a || e.jour > fixe.a) fixe.a = e.jour; }
    else {
      const id = 'auto-' + norm(e.titre).replace(/ /g, '-').slice(0, 40), l = f.find(x => x.id === id);
      if (l) { l.seances.push(s); l.a = e.jour > l.a ? e.jour : l.a; }
      else { const [humeur, phrase] = PHRASES[e.cat] ?? PHRASES.concert; f.push({ id, nom: e.titre, ou: e.salle || base.ou, cat: e.cat, lng: base.lng, lat: base.lat, x: base.x, y: base.y, approx: true, adresse: base.adresse, horaire: '', prix: e.prix ?? 'Tarif sur le site', duree: 1.5, humeur, phrase, source: e.url ?? e.source, lien: e.url ?? undefined, billets: true, a: e.jour, seances: [s], verifie: auj }); }
    }
    ajouts.push(e);
  }
  const perimes = f.filter(l => l.a && l.a < auj).map(l => l.nom);
  return { fiches: f.filter(l => !l.a || l.a >= auj || FIXES.includes(l.id)), ajouts, cote, perimes };
}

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
const evenement = (titre, debut, fin, salle, adresse, url, prix) => { const d = bruxelles(debut), f = bruxelles(fin); return d && texte(titre) ? { titre: nettoyer(titre), jour: d.jour, h: d.h, fin: f?.jour ?? d.jour, salle: texte(salle), adresse: texte(adresse), url: /^https?:\/\//.test(url ?? '') ? url : null, prix: texte(prix) || null } : null; };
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
const MOIS = { janv: 1, janvier: 1, fevr: 2, fev: 2, fevrier: 2, mars: 3, avr: 4, avril: 4, mai: 5, juin: 6, juil: 7, juillet: 7, aout: 8, sept: 9, septembre: 9, oct: 10, octobre: 10, nov: 11, novembre: 11, dec: 12, decembre: 12, jan: 1 };
/** « 7 janvier 2027, 20h », « ven. 08 jan. 27 20h00 », « 12/01/2027 ». Sans année : la première date possible à partir de « repere ». */
export function dateFr(v, repere) {
  const t = texte(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), h = t.match(/\b(\d{1,2})\s*[h:]\s*(\d{2})?\b(?!\d)/), hh = h && +h[1] < 24 ? `${h[1].padStart(2, '0')}:${h[2] ?? '00'}` : null;
  let m = t.match(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/), j, mo, a; if (m) [j, mo, a] = [+m[1], +m[2], +m[3]];
  else { m = t.match(/\b(\d{1,2})(?:er)?\s+([a-z]+)\.?(?:\s+(\d{4}|\d{2})(?!\s*[h:]|\d))?/); if (!m || !MOIS[m[2]]) return null; j = +m[1]; mo = MOIS[m[2]]; a = m[3] ? +m[3] + (m[3].length === 2 ? 2000 : 0) : null; }
  const f = y => `${y}-${String(mo).padStart(2, '0')}-${String(j).padStart(2, '0')}`; if (j < 1 || j > 31 || mo < 1 || mo > 12) return null;
  if (!a) { if (!repere) return null; a = +repere.slice(0, 4); if (f(a) < repere) a++; }
  return { jour: f(a), h: hh };
}
const PETITS = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'et', 'a', 'à', 'au', 'aux', 'en', 'un', 'une', 'the', 'of', 'and', 'd', 'l']);
/** Les titres tout en capitales deviennent lisibles. */
const nettoyer = s => titre(s);
export const titre = s => {
  const t = texte(s).replace(/^\d{1,2}\/\d{1,2}\s*(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)?\s*,?\s*/i, '').replace(/^"\s*([^"]*?)\s*"$/, '$1').replace(/"\s*([^"]*?)\s*"/g, '« $1 »'), L = t.match(/\p{L}/gu) ?? [], M = t.match(/\p{Lu}/gu) ?? [];
  if (L.length < 5 || M.length / L.length < .75) return t;
  return t.toLowerCase().replace(/(^|[^\p{L}\d])([\p{L}\d]+)/gu, (m, av, mot, i) => { const debut = i === 0 || /[«:–—]\s*$|[-] $/.test(t.slice(0, i + av.length)), elision = /['’]/.test(av); return av + (!debut && (elision || PETITS.has(mot)) ? mot : mot[0].toUpperCase() + mot.slice(1)); });
};
const ev = (t, d, salle, url, prix = null) => d && texte(t) ? [{ titre: titre(t), jour: d.jour, h: d.h, fin: d.jour, salle, adresse: '', url, prix }] : [];
const abs = (u, b) => { try { const x = new URL(texte(u), b); return /^https?:$/.test(x.protocol) ? x.href : null; } catch { return null; } };
export const lireForum = (html, base) => [...html.matchAll(/id="HOMEPAGE_SliderTexte_Event">([\s\S]*?)<\/div>\s*<div id="HOMEPAGE_SliderTexte_Date">([\s\S]*?)<\/div>(?:\s*<a href="([^"]+)")?/g)].flatMap(m => ev(m[1], dateFr(m[2]), 'Le Forum', m[3] ? abs(m[3], base) : null));
export const lireOm = (html, base) => html.split(/<li class="item salle_/).slice(1).flatMap(b => { const s = [...b.matchAll(/<span>([\s\S]*?)<\/span>/g)].map(x => texte(x[1])), t = b.match(/<strong>([\s\S]*?)<\/strong>/), p = b.match(/class="porte">\s*Portes\s*—\s*(\d{2}:\d{2})/), u = b.match(/href="([^"]+)"[^>]*class="stretched-link/), d = dateFr(s[0]); return ev(t?.[1], d && { ...d, h: p?.[1] ?? null }, s[1] ?? '', u ? abs(u[1], base) : null, /Sold out/i.test(b) ? 'Complet' : null); });
/** Les spectacles dont la dernière date affichée est passée ne sont pas relus. */
export const liensTheatre = (html, base, auj = '') => { const ms = [...html.matchAll(/href="([^"]*\/evenement\/[^"#?]+)"/g)], vus = new Map();
  ms.forEach((m, i) => { const u = abs(m[1], base); if (!u?.startsWith(new URL(base).origin + '/evenement/')) return; const suite = html.slice(m.index, ms.slice(i + 1).find(n => n[1] !== m[1])?.index ?? m.index + 3000), d = [...suite.matchAll(/class="date-(?:start|end)">([\s\S]*?)<\/span>/g)].map(x => dateFr(x[1])?.jour).filter(Boolean).sort().pop(); if (!vus.get(u)) vus.set(u, d ?? null); });
  return [...vus].filter(([, d]) => !d || d >= auj).map(([u]) => u); };
/** Sans période complète (avec l'année) sur la page, on ne devine pas : d'anciens spectacles y restent en ligne. */
export const lireTheatre = (html, url) => {
  const t = html.match(/event-header__title">([\s\S]*?)<\/h1>/)?.[1], salle = 'Théâtre de Liège', i = html.indexOf('event-header__date">'), ent = i < 0 ? '' : html.slice(i, i + 600), lu = k => dateFr(ent.match(new RegExp(`date-${k}">([\\s\\S]*?)</span>`))?.[1] ?? '')?.jour, deb = lu('start'), fin = lu('end') ?? deb;
  if (!deb) return [];
  return html.split(/<div class="edc-body">/).slice(1).flatMap(b => { const x = k => texte(b.match(new RegExp(`edc-body__${k}">([\\s\\S]*?)</span>`))?.[1]); if (/scolaire|annul|report/i.test(x('info') + x('btn'))) return []; const d = dateFr(x('sceances-date'), deb); if (!d || d.jour < deb || d.jour > fin) return []; return ev(t, d && { ...d, h: x('sceances-time').match(/^\d{2}:\d{2}$/)?.[0] ?? null }, salle, url, /complet/i.test(x('btn')) ? 'Complet' : null); });
};
export const lireOprl = (html, base) => { const bloc = html.slice(html.indexOf('gbl-calendar')), ps = [...bloc.matchAll(/<a[^>]*href="((?:https:\/\/www\.oprl\.be)?\/fr\/concerts\/[a-z0-9-]+)"[^>]*>([\s\S]*?)<\/a>/g)], vus = new Set();
  return ps.flatMap((m, i) => { const t = texte(m[2]); if (!t || vus.has(m[1])) return []; const suite = bloc.slice(m.index, ps.slice(i + 1).find(n => n[1] !== m[1])?.index ?? m.index + 4000), x = texte(suite.replace(/<\/(div|li|span|p|time|h\d)>/g, ' ')), d = x.match(/\d{1,2}\s+[a-zéû]+\.?\s+\d{2,4}\b/i), h = x.match(/\b(\d{1,2})\s*[h:]\s*(\d{2})\b/); if (!d) return []; vus.add(m[1]); const q = dateFr(d[0]); return ev(t, q && { ...q, h: h ? `${h[1].padStart(2, '0')}:${h[2]}` : null }, /Liège, Salle Philharmonique/.test(x) ? 'Salle Philharmonique' : 'Hors de la Salle Philharmonique', abs(m[1], base)); }); };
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
  const f = structuredClone(fiches), ajouts = [], precises = [], cote = [], limite = new Date(new Date(auj + 'T12:00Z').getTime() + jours * 864e5).toISOString().slice(0, 10);
  const tete = v => norm(texte(v).split(/[,:–—]| - /)[0]), meme = (a, b) => { const x = norm(a), y = norm(b); return x === y || (tete(a).length > 5 && tete(a) === tete(b)) || (Math.min(x.length, y.length) > 5 && (x.includes(y) || y.includes(x))); };
  for (const e of recus) {
    if (e.jour < auj || e.jour > limite) continue;
    const base = SALLES.find(x => x.r.test(norm(e.salle))) ?? (e.salle ? null : SALLES.find(x => x.r.test(norm(e.source)))), fixe = base?.fiche && f.find(l => l.id === base.fiche);
    const raison = !base ? `lieu inconnu : ${e.salle || 'non précisé'}` : e.fin > e.jour && (new Date(e.fin) - new Date(e.jour)) / 864e5 > 1 ? 'plusieurs jours, dates à préciser' : null;
    if (raison) { cote.push({ ...e, raison }); continue; }
    const place = f.filter(l => l.adresse === base.adresse), deja = place.flatMap(l => (l.seances ?? []).map(s => ({ l, s }))).find(({ l, s }) => s.jour === e.jour && (meme(s.titre ?? l.nom, e.titre) ? !s.h || !e.h || s.h === e.h : s.h && s.h === e.h));
    if (deja) { if (!deja.s.h && e.h) { deja.s.h = e.h; precises.push(e); } if (e.prix === 'Complet' && deja.s.prix !== 'Complet') { deja.s.prix = 'Complet'; precises.push(e); } continue; }
    const s = { jour: e.jour, h: e.h, titre: e.titre, ...(e.prix ? { prix: e.prix } : {}), ...(e.url ? { lien: e.url } : {}), source: e.source };
    if (fixe?.seances) { fixe.seances.push(s); fixe.seances.sort((a, b) => a.jour.localeCompare(b.jour)); if (!fixe.a || e.jour > fixe.a) fixe.a = e.jour; }
    else {
      const id = 'auto-' + norm(e.titre).replace(/ /g, '-').slice(0, 40), l = f.find(x => x.id === id) ?? place.find(x => x.seances && x.cat === e.cat && !FIXES.includes(x.id) && meme(x.nom, e.titre));
      if (l) { l.seances.push(s); l.seances.sort((a, b) => a.jour.localeCompare(b.jour)); l.a = !l.a || e.jour > l.a ? e.jour : l.a; }
      else { const [humeur, phrase] = PHRASES[e.cat] ?? PHRASES.concert; f.push({ id, nom: e.titre, ou: e.salle || base.ou, cat: e.cat, lng: base.lng, lat: base.lat, x: base.x, y: base.y, approx: true, adresse: base.adresse, horaire: '', prix: e.prix ?? 'Tarif sur le site', duree: 1.5, humeur, phrase, source: e.url ?? e.source, lien: e.url ?? undefined, billets: true, a: e.jour, seances: [s], verifie: auj }); }
    }
    ajouts.push(e);
  }
  const perimes = f.filter(l => l.a && l.a < auj).map(l => l.nom);
  return { fiches: f.filter(l => !l.a || l.a >= auj || FIXES.includes(l.id)), ajouts, precises, cote, perimes };
}

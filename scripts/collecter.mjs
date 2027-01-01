// Lit les agendas, ajoute les nouveautés à fiches.json et écrit un rapport. La mise en ligne attend ta validation.
import fs from 'node:fs';
import { fusionner, liensTheatre, lireForum, lireJsonLd, lireOm, lireOprl, lireTheatre, lireTribe, permis } from './outils.mjs';
const F = new URL('../src/donnees/fiches.json', import.meta.url), R = new URL('../rapport.md', import.meta.url);
const UA = `djosef-agenda/1.0 (+${process.env.CONTACT || 'https://github.com/' + (process.env.GITHUB_REPOSITORY || 'projet-local')})`;
const auj = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Brussels' }).format(new Date());
const lire = async u => { const r = await fetch(u, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(20000) }); return { ok: r.ok, code: r.status, t: await r.text() }; };
const attendre = ms => new Promise(r => setTimeout(r, ms)), recus = [], etats = [];
for (const s of JSON.parse(fs.readFileSync(new URL('./sources.json', import.meta.url))).filter(s => s.actif)) {
  try {
    const u = new URL(s.url), rb = await lire(u.origin + '/robots.txt');
    if (rb.code >= 500) throw new Error('robots.txt indisponible');
    if (rb.ok && !permis(rb.t, u.pathname + u.search)) { etats.push(`- ⛔ ${s.nom} : le site refuse les robots, source laissée de côté`); continue; }
    await attendre(1500); const p = await lire(s.url); if (!p.ok) throw new Error('réponse ' + p.code);
    let lus;
    if (s.type === 'tribe') lus = lireTribe(JSON.parse(p.t)); else if (s.type === 'forum') lus = lireForum(p.t, s.url); else if (s.type === 'om') lus = lireOm(p.t, s.url); else if (s.type === 'oprl') lus = lireOprl(p.t, s.url).filter(e => e.salle === 'Salle Philharmonique');
    else if (s.type === 'theatre') { lus = []; const pr = s.programme && (!rb.ok || permis(rb.t, new URL(s.programme).pathname)) ? await lire(s.programme) : null; for (const l of [...new Set([...liensTheatre(p.t, s.url, auj), ...(pr?.ok ? liensTheatre(pr.t, s.url, auj) : [])])].slice(0, 130)) { if (rb.ok && !permis(rb.t, new URL(l).pathname)) continue; await attendre(1000); const q = await lire(l); if (q.ok) lus.push(...lireTheatre(q.t, l, auj)); } }
    else lus = lireJsonLd(p.t);
    const es = lus.map(e => ({ ...e, cat: s.cat, source: s.nom }));
    recus.push(...es); etats.push(`- ${es.length ? '✅' : '⚠️'} ${s.nom} : ${es.length} événement(s) lu(s)${es.length ? '' : ', format à étudier'}`);
  } catch (e) { etats.push(`- ❌ ${s.nom} : ${e.message}`); }
}
const r = fusionner(JSON.parse(fs.readFileSync(F)), recus, auj), net = s => String(s ?? '').replace(/[<>|[\]`@#]/g, ' ').slice(0, 120);
fs.writeFileSync(F, JSON.stringify(r.fiches, null, 1) + '\n');
fs.writeFileSync(R, `## ${r.ajouts.length} nouveauté(s) à valider\n\n${r.ajouts.map(e => `- **${net(e.titre)}**, ${e.jour}${e.h ? ' à ' + e.h : ''}, ${net(e.salle || e.source)}${e.url ? ' : ' + e.url : ''}`).join('\n') || 'Rien de neuf.'}\n\n## Heures ou places précisées\n\n${r.precises.map(e => `- ${net(e.titre)}, ${e.jour}${e.h ? ' à ' + e.h : ''}${e.prix === 'Complet' ? ', complet' : ''}`).join('\n') || 'Rien.'}\n\n## Mis de côté\n\n${r.cote.map(e => `- ${net(e.titre)}, ${e.jour} (${net(e.raison)})`).join('\n') || 'Rien.'}\n\n## Retirés, car terminés\n\n${r.perimes.map(n => '- ' + net(n)).join('\n') || 'Rien.'}\n\n## Sources\n\n${etats.join('\n')}\n`);
console.log(`${r.ajouts.length} ajout(s), ${r.precises.length} précision(s), ${r.cote.length} de côté, ${r.perimes.length} terminé(s)\n${etats.join('\n')}`);

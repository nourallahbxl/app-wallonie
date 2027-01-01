// Cherche des photos libres sur Wikimedia Commons. Ne choisit rien : il dépose des candidates à regarder.
import fs from 'node:fs';
const Q = JSON.parse(fs.readFileSync(new URL('./photos-recherche.json', import.meta.url))), UA = { 'user-agent': 'djosef-photos/1.0 (https://github.com/nourallahbxl/app-wallonie)' }, out = {}, dodo = ms => new Promise(r => setTimeout(r, ms));
const net = s => (s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
fs.mkdirSync('candidates', { recursive: true });
if (fs.existsSync('candidates/index.json')) Object.assign(out, JSON.parse(fs.readFileSync('candidates/index.json')));
const prendre = async u => { for (let k = 0; k < 6; k++) { const r = await fetch(u, { headers: UA }); if (r.ok) return r; if (r.status !== 429 && r.status < 500) throw new Error('refus ' + r.status); await dodo(Math.min(60, +(r.headers.get('retry-after') || 5 * 2 ** k)) * 1000); } throw new Error('trop de demandes'); };
for (const [id, qs] of Object.entries(Q)) {
  if (out[id]?.length) continue; const vus = new Map();
  for (const q of qs) {
    const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrsearch: q + ' filetype:bitmap', gsrnamespace: '6', gsrlimit: '6', prop: 'imageinfo', iiprop: 'url|extmetadata|size', iiurlwidth: '330' });
    try { let r; for (let k = 0; k < 5; k++) { r = await (await prendre(u)).json(); if (!r.error) break; console.log('!!', id, JSON.stringify(r.error).slice(0, 160)); await dodo(8000 * (k + 1)); } if (!r.query) console.log('!!vide', q, JSON.stringify(r).slice(0, 200)); else console.log('!!ok', q, Object.values(r.query.pages).map(p => net(p.imageinfo?.[0]?.extmetadata?.LicenseShortName?.value) + (p.imageinfo ? '' : '-')).join()); for (const p of Object.values(r.query?.pages ?? {}).sort((a, b) => a.index - b.index)) { const i = p.imageinfo?.[0], m = i?.extmetadata, lic = net(m?.LicenseShortName?.value); if (i?.thumburl && /^(CC0|CC BY(-SA)? |Public domain|PDM)/i.test(lic) && !vus.has(p.title)) vus.set(p.title, { titre: p.title, auteur: net(m.Artist?.value).slice(0, 80), licence: lic, licenceUrl: m.LicenseUrl?.value ?? null, page: i.descriptionurl, mini: i.thumburl }); } } catch (e) { console.log(id, String(e)); }
    await dodo(1500);
  }
  const ls = [...vus.values()].slice(0, 8); let n = 0;
  for (const c of ls) { try { const r = await prendre(c.mini); { c.f = `${id}-${n++}.jpg`; fs.writeFileSync('candidates/' + c.f, Buffer.from(await r.arrayBuffer())); } } catch (e) { console.log(id, String(e)); } await dodo(900); }
  out[id] = ls.filter(c => c.f); console.log(id, out[id].length);
}
fs.writeFileSync('candidates/index.json', JSON.stringify(out, null, 1));

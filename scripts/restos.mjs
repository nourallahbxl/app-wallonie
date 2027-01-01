// Construit src/donnees/restos.json à partir d'OpenStreetMap (licence ODbL, crédit obligatoire).
// Usage : node scripts/restos.mjs [fichier-osm.json]. Sans fichier, interroge OpenStreetMap.
import fs from 'node:fs';
import OH from 'opening_hours';
const lire = p => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), dodo = ms => new Promise(r => setTimeout(r, ms));
export const norm = s => (s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const TAGS = { belge: 'belgian regional local brasserie', francais: 'french', italien: 'italian pizza pasta pizzeria', kebab: 'kebab turkish pita gyros doner', burger: 'burger fried_chicken chicken french_tacos', asiatique: 'asian chinese japanese thai vietnamese sushi ramen udon poke hawaiian beef_bowl korean', chinois: 'chinese', japonais: 'japanese sushi ramen udon', thai: 'thai', vietnamien: 'vietnamese', indien: 'indian naan pakistani afghan', libanais: 'lebanese syrian middle_eastern', grec: 'greek gyros', marocain: 'moroccan couscous', africain: 'african', espagnol: 'spanish tapas', mexicain: 'mexican latin_american brazilian tex-mex', frites: 'friture fries friterie fried_food', sandwich: 'sandwich salad soup healthy snack', sucre: 'brunch tea cake ice_cream waffle dessert coffee_shop pie' };
// Quand la cuisine n'est pas indiquée, on ne retient que les noms sans ambiguïté.
const NOMS = [[/\b(pita|kebab|doner|durum)\b/, 'kebab'], [/\b(burger|burgers|chicken|tacos|belchicken|chick)\b/, 'burger'], [/\bpizz/, 'italien'], [/\bpates\b/, 'italien'], [/\b(sushi|ramen)\b/, 'japonais'], [/\b(asia|asie|wok|poke)\b/, 'asiatique'], [/\bbo bun\b/, 'vietnamien'], [/\bhong kong\b/, 'chinois'], [/\b(tandoori|raja ji|star of india)\b/, 'indien'], [/\b(falafel|liban|alep|phenicien)\b/, 'libanais'], [/\b(maroc|marrakech)\b/, 'marocain'], [/\bafrique\b/, 'africain'], [/\b(casa paco|zocco chico|la bodega)\b/, 'espagnol'], [/\b(mexy|atahualpa)\b/, 'mexicain'], [/\b(friterie|frites)\b/, 'frites'], [/\b(pannini|panini|sandwicherie|sandwiche|snack)\b/, 'sandwich'], [/\bkreta\b/, 'grec'], [/\b(taverne|brasserie)\b/, 'belge']];
// Halal : seulement si OpenStreetMap le dit ou si une source publique l'annonce. Jamais déduit du type de cuisine.
const HALAL = { 'my falafel': 'https://de.restaurantguru.com/Liege/68', 'bro s burger kitchen': 'https://www.enprimeurclub.com/restaurants/bros-burger-kitchen-lige-restaurant', 'snack royal': 'https://www.zabihah.com/restaurants/cb57470a-7767-11ef-95ae-6045bdeb9f57/snack-royal-lige-wallonie' };
export function cuisines(t) {
  const c = new Set((t.cuisine ?? '').split(/[;,]/).map(x => x.trim().toLowerCase()).filter(Boolean)), r = Object.entries(TAGS).filter(([, v]) => v.split(' ').some(x => c.has(x))).map(([k]) => k), n = norm(t.name);
  if (!r.length) for (const [re, k] of NOMS) if (re.test(n)) { r.push(k); break; }
  // L'étiquette large passe après la précise : la photo et le texte suivent la première.
  const large = r.indexOf('asiatique'); if (large >= 0) r.splice(large, 1); if (large >= 0 || r.some(x => ['chinois', 'japonais', 'thai', 'vietnamien'].includes(x))) r.push('asiatique');
  if (['yes', 'only'].includes(t['diet:halal']) || HALAL[n]) r.push('halal');
  if ([t['diet:vegetarian'], t['diet:vegan']].some(x => ['yes', 'only'].includes(x))) r.push('vege');
  return r;
}
/** Une semaine ordinaire, sans férié : { 0: [[12, 14.5], [18, 23]], … }. Rien si l'horaire est illisible. */
export function semaine(oh) {
  if (!oh || /^(off|closed)$/i.test(oh)) return null;
  try {
    const o = new OH(oh, { lat: 50.64, lon: 5.57, address: { country_code: 'be', state: 'Wallonie' } }, { locale: 'fr' }), d = new Date(2027, 2, 8), s = {};
    for (const [a, b, doute] of o.getOpenIntervals(d, new Date(2027, 2, 15))) { if (doute) continue; const j = a.getDay(), h = a.getHours() + a.getMinutes() / 60, n = h + (b - a) / 36e5; if (n - h > 24) return null; (s[j] ??= []).push([+h.toFixed(2), +n.toFixed(2)]); }
    // Une plage qui commence à minuit prolonge la veille.
    for (let j = 0; j < 7; j++) { const v = s[j]?.find(x => x[0] === 0 && x[1] <= 6), y = s[(j + 6) % 7]?.find(x => x[1] === 24); if (v && y) { y[1] = 24 + v[1]; s[j] = s[j].filter(x => x !== v); if (!s[j].length) delete s[j]; } }
    return Object.keys(s).length ? s : null;
  } catch { return null; }
}
const loin = (a, b) => Math.hypot((a.lat - b.lat) * 111e3, (a.lng - b.lng) * 70.5e3);
export function construire(elements, fiches) {
  // La carte de secours est dessinée : on y place chaque point par régression sur les fiches déjà placées.
  const ref = fiches.filter(l => !l.approx && l.lat > 50.6 && l.lat < 50.67 && l.lng > 5.54), mc = (k, f) => { const n = ref.length, mx = ref.reduce((s, l) => s + f(l), 0) / n, my = ref.reduce((s, l) => s + l[k], 0) / n, p = ref.reduce((s, l) => s + (f(l) - mx) * (l[k] - my), 0) / ref.reduce((s, l) => s + (f(l) - mx) ** 2, 0); return v => Math.round(my + p * (v - mx)); };
  const X = mc('x', l => l.lng), Y = mc('y', l => l.lat), out = [], ecartes = {};
  const non = r => { ecartes[r] = (ecartes[r] ?? 0) + 1; };
  for (const e of [...elements].sort((a, b) => b.timestamp.localeCompare(a.timestamp))) {
    const t = e.tags, lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon, nom = t.name?.replace(/^Restaurant \| /, '').trim(), frais = [e.timestamp, t.check_date, t['check_date:opening_hours']].filter(Boolean).map(x => x.slice(0, 7)).sort().pop();
    if (!nom || !lat) { non('sans nom'); continue; } if (t.brand || t['brand:wikidata'] || /^(belchicken|o'?tacos|chamas tacos)/i.test(nom)) { non('chaîne'); continue; }
    if (/^(off|closed)$/i.test(t.opening_hours ?? '') || Object.keys(t).some(k => /^(disused|abandoned|was|closed)(:|$)/.test(k))) { non('fermé'); continue; }
    if (frais < '2022') { non('info trop ancienne'); continue; }
    if (/coiff|barber|salle de reception|cafeteria|cafeteriat|traiteur|boucherie|petanque|universitaire/.test(norm(nom))) { non('pas un resto ouvert à tous'); continue; }
    const c = cuisines(t); if (!c.some(x => x !== 'halal' && x !== 'vege')) { if (frais < '2023') { non('cuisine inconnue et info ancienne'); continue; } c.unshift('autre'); }
    const mots = norm(nom).split(' ').filter(x => x.length > 3 && !['restaurant', 'taverne', 'cafe', 'brasserie', 'chez', 'snack', 'pizzeria', 'pizza', 'sushi', 'pita', 'burger', 'friterie', 'liege', 'grill', 'tacos', 'poke', 'delices', 'place', 'maison', 'saint', 'bistrot', 'pates', 'carre'].includes(x)), pareil = l => loin(l, { lat, lng }) < 120 && (norm(l.nom) === norm(nom) || mots.some(m => norm(l.nom).split(' ').includes(m)));
    const jumeau = fiches.find(pareil) ?? out.find(pareil); if (jumeau) { non('doublon'); if (process.env.DETAIL) console.log('doublon :', nom, '=', jumeau.nom); continue; }
    const rue = [t['addr:street'], t['addr:housenumber']?.replace(/;/g, '-')].filter(Boolean).join(' '), cp = t['addr:postcode'], ville = t['addr:city']?.replace(/^liège.*$/i, 'Liège').replace(/^seraing$/, 'Seraing'), s = semaine(t.opening_hours), web = [t.website, t['contact:website']].find(u => /^https?:\/\/[^\s"<>]+$/.test(u ?? '')), tel = (t.phone ?? t['contact:phone'])?.split(/[;,]/)[0].replace(/[^+\d]/g, '');
    out.push({ id: `osm-${e.type[0]}${e.id}`, nom, ou: rue || 'Adresse sur la carte', adresse: rue ? `${rue}${cp || ville ? ', ' + [cp, ville ?? 'Liège'].filter(Boolean).join(' ') : ', Liège'}` : 'Liège', cat: 'resto', cuisines: c, lng: +lng.toFixed(5), lat: +lat.toFixed(5), x: X(lng), y: Y(lat), ...(s ? { semaine: s } : {}), horaire: s ? '' : t.opening_hours === '24/7' ? 'Jour et nuit' : 'Horaires non renseignés', prix: '', duree: c.some(x => ['kebab', 'burger', 'frites', 'sandwich', 'sucre'].includes(x)) ? .75 : 1.5, humeur: 'content', phrase: '', ...(web ? { lien: web } : {}), ...(tel?.length >= 9 ? { tel } : {}), source: `https://www.openstreetmap.org/${e.type}/${e.id}`, verifie: frais, osm: true });
  }
  return { restos: out.sort((a, b) => a.nom.localeCompare(b.nom, 'fr')), ecartes };
}
const REQ = '[out:json][timeout:90];nwr["amenity"~"^(restaurant|fast_food)$"]["name"](50.595,5.52,50.675,5.625);out tags center meta;';
if (process.argv[1]?.endsWith('restos.mjs')) {
  let el = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2])) : null;
  for (const h of el ? [] : ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter']) { try { const r = await fetch(h, { method: 'POST', body: new URLSearchParams({ data: REQ }), headers: { 'user-agent': 'djosef-restos/1.0 (+https://github.com/nourallahbxl/app-wallonie)' } }); if (r.ok) { el = (await r.json()).elements; break; } } catch { /* serveur suivant */ } await dodo(5000); }
  if (!(el?.length > 200)) { console.error('OpenStreetMap ne répond pas ou renvoie trop peu de lieux : rien changé.'); process.exit(1); }
  const avant = (() => { try { return lire('../src/donnees/restos.json'); } catch { return []; } })(), { restos, ecartes } = construire(el, lire('../src/donnees/fiches.json')), ids = new Set(restos.map(l => l.id)), vieux = new Set(avant.map(l => l.id));
  fs.writeFileSync(new URL('../src/donnees/restos.json', import.meta.url), '[\n' + restos.map(l => JSON.stringify(l)).join(',\n') + '\n]\n');
  const net = s => s.replace(/[\[\]<>*_`|@]/g, ''), liste = l => l.slice(0, 60).map(x => `- ${net(x.nom)}, ${net(x.ou)}`).join('\n') || 'Aucun.';
  fs.writeFileSync(new URL('../rapport.md', import.meta.url), `## Restos mis à jour depuis OpenStreetMap\n\n${restos.length} restos.\n\n### Nouveaux\n\n${liste(restos.filter(l => !vieux.has(l.id)))}\n\n### Disparus\n\n${liste(avant.filter(l => !ids.has(l.id)))}\n`);
  console.log(restos.length, 'restos', ecartes);
}

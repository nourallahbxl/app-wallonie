// Restos de Liège dans OpenStreetMap (licence ODbL : citer « contributeurs OpenStreetMap »).
import fs from 'node:fs';
const q = `[out:json][timeout:90];nwr["amenity"~"^(restaurant|fast_food)$"]["name"](50.595,5.52,50.675,5.625);out tags center meta;`;
const dodo = ms => new Promise(r => setTimeout(r, ms));
for (const h of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']) {
  try { const r = await fetch(h, { method: 'POST', body: new URLSearchParams({ data: q }), headers: { 'user-agent': 'djosef-restos/1.0 (https://github.com/nourallahbxl/app-wallonie)' } }); console.log(h, r.status); if (!r.ok) { await dodo(5000); continue; }
    const j = await r.json(); if (!j.elements?.length) continue; fs.writeFileSync('osm-restos.json', JSON.stringify(j.elements)); console.log('!!', j.elements.length); process.exit(0); } catch (e) { console.log(h, String(e)); }
}
process.exit(1);

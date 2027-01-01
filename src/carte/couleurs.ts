export type Teintes = { sol: string; rue: string; eau: string; parc: string; bati: string; rail: string; texte: string };
export const JOUR: Teintes = { sol: '#ffe88f', rue: '#ffffff', eau: '#1f4e68', parc: '#b5d283', bati: '#f7d56b', rail: '#d9b64c', texte: '#6b1524' };
export const NUIT: Teintes = { sol: '#321019', rue: '#6b2433', eau: '#123449', parc: '#2f4a2c', bati: '#431722', rail: '#54202d', texte: '#ffd9a0' };
/** Habille un style OpenFreeMap (« Liberty ») avec nos couleurs et retire tout ce qui distrait. */
export function habiller(style: any, t: Teintes) {
  const s = structuredClone(style);
  s.layers = s.layers.flatMap((l: any) => {
    const src = l['source-layer'] ?? '', p = (l.paint ??= {});
    if (l.type === 'background') { l.paint = { 'background-color': t.sol }; return [l]; }
    if (l.type === 'raster' || l.type === 'fill-extrusion' || src === 'poi' || src === 'boundary' || src === 'aeroway' || /casing|outline|shield|arrow|hatching|pattern|3d/.test(l.id)) return [];
    if (l.type === 'fill') {
      const c = src === 'water' ? t.eau : src === 'park' || src === 'landcover' ? t.parc : src === 'building' ? t.bati : null;
      if (!c || p['fill-pattern']) return [];
      l.paint = { 'fill-color': c, 'fill-opacity': src === 'park' || src === 'landcover' ? 0.8 : 1 }; return [l];
    }
    if (l.type === 'line') { p['line-color'] = src === 'waterway' ? t.eau : /rail/.test(l.id) ? t.rail : t.rue; return [l]; }
    if (l.type === 'symbol') { l.paint = { 'text-color': src.startsWith('water') ? '#ffffff' : t.texte, 'text-halo-color': src.startsWith('water') ? t.eau : t.sol, 'text-halo-width': 1.4 }; return [l]; }
    return [];
  });
  return s;
}

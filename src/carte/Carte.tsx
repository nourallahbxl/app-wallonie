import { lazy, Suspense, useEffect, useState } from 'react';
import type { Point } from './Repere';
import { JOUR, NUIT } from './couleurs';
import CarteDessinee from './CarteDessinee';
const CarteVraie = lazy(() => import('./CarteVraie'));
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';
export function Carte(p: { points: Point[]; actif: string | null; trajet: Point[]; choisir: (id: string | null) => void; lister: (ids: string[]) => void; signaler: (secours: boolean) => void }) {
  const [style, setStyle] = useState<any>(undefined);   // undefined : on attend ; null : secours
  const h = new Date().getHours(), teintes = h >= 17 || h < 8 ? NUIT : JOUR;
  useEffect(() => {
    const c = new AbortController(), t = setTimeout(() => c.abort(), 6000);
    const gl = (() => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } })();
    (gl ? fetch(STYLE, { signal: c.signal }).then(r => r.ok ? r.json() : null) : Promise.resolve(null)).catch(() => null).then(s => { clearTimeout(t); setStyle(s); p.signaler(!s); });
  }, []);
  useEffect(() => { document.documentElement.style.setProperty('--onde', teintes === NUIT ? '#ffd21f' : '#c4122f'); }, [teintes]);
  if (style === undefined) return <div className="absolute inset-0" style={{ background: teintes.sol }} />;
  return style ? <Suspense fallback={<div className="absolute inset-0" style={{ background: teintes.sol }} />}><CarteVraie {...p} style={style} teintes={teintes} /></Suspense> : <CarteDessinee {...p} teintes={teintes} />;
}

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import maplibregl, { type GeoJSONSource, type Map as Carte } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { useReducedMotion } from 'motion/react';
import { camera, dureeVol } from '../courbes';
import { Paquet, Repere, type Point } from './Repere';
import { grouper } from './groupes';
import { habiller, type Teintes } from './couleurs';
type P = { style: any; points: Point[]; actif: string | null; trajet: Point[]; teintes: Teintes; choisir: (id: string | null) => void; lister: (ids: string[]) => void };
export default function CarteVraie({ style, points, actif, trajet, teintes, choisir, lister }: P) {
  const boite = useRef<HTMLDivElement>(null), carte = useRef<Carte | null>(null), [prete, setPrete] = useState(false), [els, setEls] = useState<Record<string, HTMLElement>>({});
  const calme = useReducedMotion(), fond = useRef(choisir); fond.current = choisir;
  const [zoom, setZoom] = useState(13.3);
  const groupes = useMemo(() => { const k = 512 * 2 ** zoom, r = Math.PI / 180; return grouper(points, p => ({ x: (p.lng + 180) / 360 * k, y: (0.5 - Math.log(Math.tan(Math.PI / 4 + p.lat * r / 2)) / (2 * Math.PI)) * k }), actif); }, [points, zoom, actif]);
  useEffect(() => {
    const m = new maplibregl.Map({ container: boite.current!, style: habiller(style, teintes), center: [5.5735, 50.6395], zoom: 13.3, minZoom: 10.5, maxZoom: 18, maxBounds: [[5.35, 50.52], [5.8, 50.76]], dragRotate: false, pitchWithRotate: false, attributionControl: false });
    m.touchZoomRotate.disableRotation(); m.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-left');
    m.on('style.load', () => {
      m.addSource('soiree', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'soiree', type: 'line', source: 'soiree', layout: { 'line-cap': 'round' }, paint: { 'line-color': '#ffd21f', 'line-width': 5, 'line-dasharray': [0.1, 1.8] } });
      setPrete(true);
    });
    m.on('zoomend', () => setZoom(Math.round(m.getZoom() * 2) / 2));
    m.on('click', e => { if (!(e.originalEvent.target as HTMLElement).closest('button')) fond.current(null); });
    carte.current = m; return () => { m.remove(); carte.current = null; };
  }, []);
  const cle = groupes.map(g => g.tete.id).join();
  useEffect(() => {
    const m = carte.current; if (!m) return; const e: Record<string, HTMLElement> = {};
    const ms = groupes.map(({ tete: p }) => { const d = document.createElement('div'); e[p.id] = d; if (p.presse || p.rang || p.bat) d.style.zIndex = '2'; return new maplibregl.Marker({ element: d, anchor: 'bottom-left' }).setLngLat([p.lng, p.lat]).addTo(m); });
    setEls(e); return () => ms.forEach(x => x.remove());
  }, [cle]);
  const cible = points.find(p => p.id === actif);
  useEffect(() => {
    const m = carte.current; if (!m || !cible) return;
    const a = m.project([cible.lng, cible.lat]), c = m.getContainer(), dist = Math.hypot(a.x - c.clientWidth / 2, a.y - c.clientHeight / 2);
    m.easeTo({ center: [cible.lng, cible.lat], offset: [-50, -c.clientHeight * 0.14], duration: calme ? 0 : dureeVol(dist) * 1000, easing: camera });
  }, [actif]);
  const ligne = useMemo(() => JSON.stringify(trajet.map(p => [p.lng, p.lat])), [trajet]);
  useEffect(() => { if (!prete) return; const pts = JSON.parse(ligne); (carte.current?.getSource('soiree') as GeoJSONSource)?.setData({ type: 'FeatureCollection', features: pts.length > 1 ? [{ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: pts } }] : [] }); }, [ligne, prete]);
  return <><div ref={boite} className="!absolute inset-0" style={{ background: teintes.sol }} />{groupes.map(({ tete: p, membres }) => els[p.id] && createPortal(membres.length > 1 ? <Paquet n={membres.length} bat={p.bat} ouvrir={() => { const m = carte.current; if (m && membres.length > 12 && m.getZoom() < 16) m.easeTo({ center: [membres.reduce((s, x) => s + x.lng, 0) / membres.length, membres.reduce((s, x) => s + x.lat, 0) / membres.length], zoom: m.getZoom() + 1.5, duration: calme ? 0 : 600, easing: camera }); else lister(membres.map(x => x.id)); }} /> : <Repere p={p} actif={p.id === actif} choisir={() => choisir(p.id)} />, els[p.id], p.id))}</>;
}

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useReducedMotion } from 'motion/react';
import { camera, dureeVol } from '../courbes';
import { Paquet, Repere, type Point } from './Repere';
import { grouper } from './groupes';
import type { Teintes } from './couleurs';
// Secours hors ligne, ou là où les tuiles sont bloquées (aperçu dans Claude).
const L = 900, H = 1400;
export default function CarteDessinee({ points, actif, trajet, teintes, choisir, lister }: { lister: (ids: string[]) => void; points: Point[]; actif: string | null; trajet: Point[]; teintes: Teintes; choisir: (id: string | null) => void }) {
  const boite = useRef<HTMLDivElement>(null), glisse = useRef(false), [t, setT] = useState({ w: 390, h: 800 });
  const x = useMotionValue(-240), y = useMotionValue(-160), calme = useReducedMotion(), cible = points.find(p => p.id === actif);
  useEffect(() => { const r = new ResizeObserver(([e]) => setT({ w: e.contentRect.width, h: e.contentRect.height })); r.observe(boite.current!); return () => r.disconnect(); }, []);
  useEffect(() => {
    if (!cible) return; const b = (v: number, vue: number, monde: number, m: number) => Math.min(m, Math.max(vue - monde, v));
    const nx = b(t.w / 2 - 50 - cible.x, t.w, L, 0), ny = b(t.h * 0.36 - cible.y, t.h, H, 130), o = { duration: calme ? 0 : dureeVol(Math.hypot(nx - x.get(), ny - y.get())), ease: camera };
    const v = [animate(x, nx, o), animate(y, ny, o)]; return () => v.forEach(a => a.stop());
  }, [actif, t.w, t.h]);
  const { sol, rue, eau, parc, texte } = teintes;
  return <div ref={boite} className="absolute inset-0 overflow-hidden" style={{ background: sol }}>
    <motion.div drag dragElastic={0.08} dragConstraints={{ left: t.w - L, right: 0, top: t.h - H, bottom: 130 }} onDragStart={() => { glisse.current = true; }} onDragEnd={() => { setTimeout(() => { glisse.current = false; }, 50); }}
      onClick={e => { if (!glisse.current && !(e.target as HTMLElement).closest('button')) choisir(null); }} className="absolute left-0 top-0 cursor-grab touch-none" style={{ x, y, width: L, height: H }}>
      <svg role="img" aria-label="Carte simplifiée de Liège" width={L} height={H} viewBox={`0 0 ${L} ${H}`} className="absolute inset-0 overflow-visible">
        <g fill={parc}><path d="M330 300C400 250 500 250 540 300C500 340 400 370 330 350Z" /><ellipse cx="520" cy="668" rx="34" ry="62" /><circle cx="300" cy="505" r="38" /><path d="M700 700C780 660 860 700 900 760L900 1000C800 980 710 860 700 700Z" /></g>
            <g fill="none" stroke={rue} strokeWidth="12" strokeLinecap="round"><path d="M130 -160L160 0C190 160 280 300 400 440L420 560L370 720L300 960L220 1400M0 420L180 440L400 450L560 480L760 520L900 510M0 120L200 150L420 90L700 60M400 440L560 300L760 150M0 760L180 700L370 720L560 740L700 820M560 480L600 640L700 820L760 1100" /></g>
            <path fill="none" stroke={rue} strokeWidth="5" strokeLinecap="round" d="M30 -160L60 0L130 300L180 440L180 700L100 1000M280 300L180 440M300 440L290 600L370 720M340 445L360 560M400 500L300 530M420 560L290 600M200 150L340 260M540 380L640 470M560 400L600 540M540 540L640 520M700 260L760 520L840 640M300 960L480 940M250 1200L460 1180M560 940L760 1100L900 1080M0 1000L300 960M590 -160L640 0L700 180M80 560L290 600M420 90L460 250" />
            <g fill="none" stroke={eau} strokeLinecap="round"><path d="M480 1410C540 1240 450 1020 470 860C480 760 505 680 490 610C475 550 470 510 480 465C495 395 570 345 650 285C730 225 810 170 910 125" strokeWidth="34" /><path d="M488 800C610 720 670 580 630 460C612 400 640 340 675 290" strokeWidth="20" /><path d="M520 770C620 850 660 960 780 1010C840 1035 870 1030 910 1040" strokeWidth="16" /></g>
            <g fill={texte} fontWeight="600" fontSize="16" textAnchor="middle">{([['Rocourt', 200, 200], ['Coteaux', 435, 310], ['Saint-Léonard', 620, 372], ['Bressoux', 740, 410], ['Outremeuse', 560, 545], ['Sainte-Marguerite', 230, 410], ['Laveu', 240, 640], ['Guillemins', 370, 765], ['Sclessin', 330, 1080], ['Angleur', 640, 900]] as const).map(([n, a, b]) => <text key={n} x={a} y={b}>{n}</text>)}</g>
            {trajet.length > 1 && <motion.polyline points={trajet.map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke="#ffd21f" strokeWidth="5" strokeLinecap="round" strokeDasharray="0.5 9" initial={{ opacity: 0 }} animate={{ opacity: 1 }} />}
      </svg>
      {grouper(points, p => p, actif).map(({ tete: p, membres }) => <div key={p.id} className="absolute" style={{ left: p.x, top: p.y, zIndex: p.id === actif ? 3 : p.presse || p.rang || p.bat ? 2 : 1 }}>{membres.length > 1 ? <Paquet n={membres.length} bat={p.bat} ouvrir={() => { if (!glisse.current) lister(membres.map(m => m.id)); }} /> : <Repere p={p} actif={p.id === actif} choisir={() => { if (!glisse.current) choisir(p.id); }} />}</div>)}
    </motion.div></div>;
}

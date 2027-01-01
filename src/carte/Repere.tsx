import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ICONES } from '../icones';
import { rebond, vif } from '../courbes';
import { Ripple } from '../vendor/magicui/ripple';
export type Point = { id: string; nom: string; cat: string; lng: number; lat: number; x: number; y: number; rang: number; presse: boolean; bat?: boolean };
/** Deux coups rapprochés, puis une pause, comme un cœur. Chaque lieu bat à son rythme pour que la carte ne clignote pas d'un bloc. */
function Coeur({ bat, cle, children }: { bat?: boolean; cle: string; children: ReactNode }) {
  const d = -([...cle].reduce((s, c) => s + c.charCodeAt(0), 0) % 13) / 10;
  return <div className={bat ? 'coeur' : undefined} style={bat ? { animationDelay: `${d}s` } : undefined}>{bat && <span aria-hidden className="onde" style={{ animationDelay: `${d}s` }} />}{children}</div>;
}
// Un repère = une icône ronde. Le nom ne s'ouvre que sur le lieu choisi, pour garder la carte lisible.
export function Paquet({ n, bat, ouvrir }: { n: number; bat?: boolean; ouvrir: () => void }) {
  return <div className="relative h-0 w-0"><Coeur bat={bat} cle={String(n)}><motion.button aria-label={`${n} adresses ici${bat ? ', en ce moment' : ''}`} onClick={ouvrir} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={rebond} whileTap={{ scale: 0.92 }} className="titre absolute bottom-0 left-0 grid h-12 min-w-12 place-items-center rounded-full border-2 border-white bg-[#c4122f] px-2 text-[18px] text-white">{n}</motion.button></Coeur></div>;
}
export function Repere({ p, actif, choisir }: { p: Point; actif: boolean; choisir: () => void }) {
  const I = ICONES[p.cat];
  return <div className="relative h-0 w-0">
    {actif && <Ripple mainCircleSize={44} mainCircleOpacity={0.4} numCircles={2} className="mask-none" />}
    <Coeur bat={p.bat && !actif} cle={p.id}><motion.button aria-pressed={actif} aria-label={p.bat ? `${p.nom}, en ce moment` : p.nom} onClick={choisir} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={rebond} whileTap={{ scale: 0.92 }}
      className="absolute bottom-0 left-0 flex h-11 items-center rounded-[22px] rounded-bl-md border-2 border-white px-2.5 font-bold text-white" style={{ background: actif ? '#2a0a10' : '#c4122f', transformOrigin: '0 100%' }}>
      <I size={20} aria-hidden />
      <AnimatePresence initial={false}>{actif && <motion.span className="overflow-hidden whitespace-nowrap text-[15px]" initial={{ width: 0 }} animate={{ width: 'auto' }} exit={{ width: 0 }} transition={vif}><span className="block max-w-[190px] truncate pl-2">{p.nom}</span></motion.span>}</AnimatePresence>
      {(p.rang > 0 || p.presse) && <span aria-hidden className="absolute -right-2 -top-2 grid h-[22px] min-w-[22px] place-items-center rounded-full border-2 border-white bg-[#ffd21f] px-0.5 text-[13px] leading-none text-[#2a0a10]">{p.rang || '!'}</span>}
    </motion.button></Coeur></div>;
}

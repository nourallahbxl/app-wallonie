import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useDragControls } from 'motion/react';
import NumberFlow, { NumberFlowGroup } from '@number-flow/react';
import { DragDropProvider } from '@dnd-kit/react';
import { useSortable } from '@dnd-kit/react/sortable';
import { move } from '@dnd-kit/helpers';
import { GripVertical, X } from 'lucide-react';
import TearTicket from './vendor/react-bits/TearTicket';
import ElasticSlider from './vendor/react-bits/ElasticSlider';
import { PartyPopper } from '@/registry/icons/party-popper';
import { derouler, gratuit, nomDu, quand, type Etape, type Lieu } from './lieux';
import { ICONES } from './icones';
import { Rond } from './Perso';
import type { Avatar } from './avatar';
import { heure, long } from './dates';
import { pose, sortie } from './courbes';

export function Feuille({ titre, fermer, children }: { titre: string; fermer: () => void; children: ReactNode }) {
  const c = useDragControls(), r = useRef<HTMLDivElement>(null);
  useEffect(() => { const avant = document.activeElement as HTMLElement | null; r.current?.focus(); const k = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented) fermer(); }; addEventListener('keydown', k); return () => { removeEventListener('keydown', k); avant?.focus?.(); }; }, []);
  return (
    <motion.div ref={r} tabIndex={-1} role="dialog" aria-modal="true" aria-label={titre} drag="y" dragListener={false} dragControls={c} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.6 }}
      onDragEnd={(_, i) => { if (i.offset.y > 90 || i.velocity.y > 500) fermer(); }} initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: sortie }} transition={pose}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[82%] flex-col rounded-t-3xl bg-white outline-none">
      <div onPointerDown={e => c.start(e)} className="shrink-0 cursor-grab touch-none px-5 pt-3"><div className="mx-auto h-1.5 w-12 rounded-full bg-[#2a0a10]/30" /></div>
      <div className="flex shrink-0 items-center justify-between gap-3 px-5 pb-3 pt-2"><h2 className="titre text-[26px]">{titre}</h2><button aria-label="Fermer" onClick={fermer} className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#ffe88f]"><X size={20} /></button></div>
      <div className="min-h-0 overflow-y-auto px-5 pb-6">{children}</div>
    </motion.div>);
}

function Ligne({ e, i, jour, retirer }: { e: Etape; i: number; jour: string; retirer: () => void }) {
  const { ref, handleRef, isDragging } = useSortable({ id: e.l.id, index: i }), n = nomDu(e.l, jour);
  return <li ref={ref} className="flex items-center gap-1 rounded-2xl border-2 bg-white py-1.5 pl-1" style={{ borderColor: e.souci ? '#c4122f' : '#2a0a10', boxShadow: isDragging ? '0 12px 28px #2a0a1055' : 'none' }}>
    <button ref={handleRef} aria-label={`Déplacer ${n}`} className="grid h-12 w-9 shrink-0 cursor-grab touch-none place-items-center"><GripVertical size={20} /></button>
    <span className="w-[54px] shrink-0 font-bold">{e.souci ? '' : heure(e.h)}</span>
    <div className="min-w-0 flex-1"><p className="m-0 font-bold leading-tight">{n}</p><p className="m-0 text-[15px] leading-snug" style={{ color: e.souci ? '#b00f29' : undefined }}>{e.souci ?? (e.flou ? 'Horaire à vérifier' : e.l.ou)}</p></div>
    <button aria-label={`Retirer ${n}`} onClick={retirer} className="grid h-11 w-11 shrink-0 place-items-center"><X size={18} /></button></li>;
}
export function Soiree({ ls, jour, debut, setDebut, ranger, inviter, valider }: { inviter: () => void; ls: Lieu[]; jour: string; debut: number; setDebut: (h: number) => void; ranger: (l: Lieu[]) => void; valider: () => void }) {
  const { etapes, fin } = derouler(ls, jour, debut), f = Math.round(fin * 60) % 1440, inconnus = ls.filter(l => l.montant === undefined && !gratuit(l, jour)).length;
  if (!ls.length) return <p className="m-0">Rien pour l'instant. Touche un lieu sur la carte, puis « Ajouter ».</p>;
  return <>
    <p className="m-0 font-semibold first-letter:uppercase">{long(jour)}</p>
    <div className="mb-4 mt-1 flex items-center gap-3"><span className="w-[104px] shrink-0 whitespace-nowrap">Départ {heure(debut)}</span><ElasticSlider value={debut} startingValue={10} maxValue={23} isStepped stepSize={0.5} onChange={setDebut} valuePosition="none" thumb ariaLabel="Heure de départ" formatValue={heure} rangeColor="#c4122f" trackColor="#2a0a1033" thumbColor="#2a0a10" restOpacity={1} leftIcon={<span />} rightIcon={<span />} thickness={8} /></div>
    <DragDropProvider onDragEnd={e => { if (!e.canceled) { const ids = move(ls.map(l => l.id), e); ranger(ids.map(id => ls.find(l => l.id === id)!)); } }}>
      <ol className="m-0 grid list-none gap-2 p-0">{etapes.map((e, i) => <Ligne key={e.l.id} e={e} i={i} jour={jour} retirer={() => ranger(ls.filter(l => l !== e.l))} />)}</ol>
    </DragDropProvider>
    <div className="my-4 grid grid-cols-2 gap-2">
      <div className="rounded-2xl bg-[#ffe88f] p-3"><p className="m-0 text-[15px]">Budget connu</p><span className="titre text-[28px]"><NumberFlow value={Math.round(ls.reduce((s, l) => s + (gratuit(l, jour) ? 0 : l.montant ?? 0), 0))} suffix=" €" /></span>{inconnus > 0 && <p className="m-0 text-sm">{inconnus} prix à vérifier</p>}</div>
      <div className="rounded-2xl bg-[#ffe88f] p-3"><p className="m-0 text-[15px]">Fin vers</p><NumberFlowGroup><span className="titre text-[28px]"><NumberFlow value={Math.floor(f / 60)} /><NumberFlow value={f % 60} prefix=":" format={{ minimumIntegerDigits: 2 }} /></span></NumberFlowGroup><p className="m-0 text-sm">Trajets non comptés</p></div>
    </div>
    <div className="flex gap-2"><button onClick={inviter} className="btn flex-1 bg-[#ffd21f]">Inviter</button><button disabled={etapes.some(e => e.souci)} onClick={valider} className="btn flex-1 bg-[#c4122f] text-white disabled:opacity-50">C'est parti</button></div></>;
}
export function Billet({ ls, jour, debut }: { ls: Lieu[]; jour: string; debut: number }) {
  const [ok, setOk] = useState(false), w = Math.min(340, innerWidth - 64), e = derouler(ls, jour, debut).etapes;
  return <div className="grid justify-items-center gap-5 overflow-hidden pb-2 pt-5">
    <TearTicket width={w} height={190} stubSize={96} radius={18} background="#c4122f" stubBackground="#ffd21f" color="#fff" border={false} tilt={false} tearAngle={14} stretch={12} resistance={0.25} torn={ok} onTear={() => setOk(true)} ariaLabel="Détacher le talon pour confirmer"
      stub={<div className="grid h-full place-items-center p-2 text-center font-bold text-[#2a0a10]">Tire un coin</div>}>
      <div className="pointer-events-none flex h-full flex-col justify-between p-4 pr-28 text-left"><div><p className="m-0 text-[15px] first-letter:uppercase">{long(jour)}, {heure(e[0]?.h ?? debut)}</p><p className="titre m-0 line-clamp-2 text-[20px]">{ls[0] && nomDu(ls[0], jour)}</p></div><p className="m-0 line-clamp-2 text-[15px] leading-snug">{ls.slice(1).map(l => nomDu(l, jour)).join(', puis ') || ls[0]?.ou}</p></div>
    </TearTicket>
    <p role="status" className="m-0 flex min-h-12 items-center gap-2 text-center font-semibold">{ok ? <><PartyPopper animate size={30} /> Bonne soirée ! Pense à réserver.</> : 'Tire un coin du talon jaune pour confirmer.'}</p>
    <p className="m-0 text-center text-[15px]">Un souvenir de ton programme, pas un ticket d'entrée.</p></div>;
}
export function Liste({ ls, jour, aller }: { ls: Lieu[]; jour: string; aller: (l: Lieu) => void }) {
  return <ul className="m-0 grid list-none gap-2 p-0">{ls.map(l => { const I = ICONES[l.cat]; return <li key={l.id}><button onClick={() => aller(l)} className="flex min-h-14 w-full items-center gap-3 rounded-2xl bg-[#ffe88f] px-3.5 py-2.5 text-left leading-tight"><I size={22} aria-hidden className="shrink-0" /><span className="min-w-0"><strong className="block">{nomDu(l, jour)}</strong><span className="text-[15px]">{quand(l, jour)}</span></span></button></li>; })}</ul>;
}
const CLE = 'djosef-vote-boulet';
export function Question({ a }: { a: Avatar }) {
  const [vote, setVote] = useState<number | null>(() => { try { const v = localStorage.getItem(CLE); return v === null ? null : +v; } catch { return null; } });
  const voter = (i: number) => { setVote(i); try { localStorage.setItem(CLE, String(i)); } catch { /* vote non gardé */ } };
  return <><p className="titre mb-4 mt-0 text-[22px]">Le boulet : sauce lapin ou sauce tomate ?</p>
    {['Sauce lapin', 'Sauce tomate'].map((n, i) => <button key={n} aria-pressed={vote === i} onClick={() => voter(i)} className="relative mb-2 block h-16 w-full overflow-hidden rounded-2xl border-2 border-[#2a0a10] bg-white px-4 text-left text-[18px] font-bold">
      <motion.span className="absolute inset-0 origin-left bg-[#ffd21f]" initial={false} animate={{ scaleX: vote === i ? 1 : 0 }} transition={{ type: 'spring', visualDuration: 0.45, bounce: 0.1 }} /><span className="relative">{n}</span>{vote === i && <motion.span layoutId="ma-voix" className="absolute right-3 top-2" transition={pose}><Rond a={a} taille={44} className="border-2 border-white" /></motion.span>}</button>)}
    <p role="status" className="mb-0 mt-3">{vote === null ? 'Un vote par personne. Tu peux changer d\'avis.' : 'Ton vote est gardé sur cet appareil. Les résultats de tous les Liégeois viendront plus tard.'}</p></>;
}

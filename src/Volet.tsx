import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { MessageCircleQuestion, UserRound } from 'lucide-react';
import { badge, CATS, FILMS, LIEUX, nomDu, prochain, quand, type Lieu } from './lieux';
import { compter, deCuisine, nomCuisine } from './cuisines';
import { VERSION } from './version';
import { ICONES } from './icones';
import { Rond } from './Perso';
import type { Avatar } from './avatar';
import { long } from './dates';
import { pose, sortie, vif } from './courbes';
export function Trois({ ouvert, basculer }: { ouvert: boolean; basculer: () => void }) {
  return <button onClick={basculer} aria-expanded={ouvert} aria-label={ouvert ? 'Fermer le menu' : 'Ouvrir le menu'} className="grid h-14 w-14 shrink-0 place-items-center rounded-[18px] bg-[#ffd21f]">
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden stroke="#2a0a10" strokeWidth="3.4" strokeLinecap="round">
      <motion.line x1="3" x2="23" initial={false} animate={ouvert ? { y1: 4, y2: 22 } : { y1: 5, y2: 5 }} transition={vif} />
      <motion.line x1="3" x2="23" y1="13" y2="13" initial={false} animate={{ opacity: ouvert ? 0 : 1, scaleX: ouvert ? 0 : 1 }} transition={vif} />
      <motion.line x1="3" x2="23" initial={false} animate={ouvert ? { y1: 22, y2: 4 } : { y1: 21, y2: 21 }} transition={vif} />
    </svg></button>;
}
export function Volet({ auj, jour, fermer, aller, question, profil, surCarte, a, sien, atelier }: { a: Avatar; sien: boolean; atelier: () => void; surCarte: (c: string | null) => void; profil: () => void; auj: string; jour: string; fermer: () => void; aller: (l: Lieu, j: string) => void; question: () => void }) {
  const [vue, setVue] = useState<string | null>('ephemere'), [cuisine, setCuisine] = useState<string | null>(null), r = useRef<HTMLElement>(null);
  useEffect(() => { r.current?.focus(); const k = (e: KeyboardEvent) => e.key === 'Escape' && fermer(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const futurs = LIEUX.map(l => ({ l, j: prochain(l, jour) ?? prochain(l, auj) })).filter((x): x is { l: Lieu; j: string } => !!x.j).sort((a, b) => a.j.localeCompare(b.j));
  const cats = CATS.map(c => ({ ...c, ls: c.id === 'ephemere' ? futurs.filter(x => badge(x.l, auj)).sort((a, b) => a.l.a!.localeCompare(b.l.a!)) : futurs.filter(x => x.l.cat === c.id) })).filter(c => c.ls.length);
  return <>
    <motion.div aria-hidden onClick={fermer} className="absolute inset-0 z-[18] bg-[#2a0a10]/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: sortie }} />
    <motion.nav ref={r} tabIndex={-1} aria-label="Catégories" drag="x" dragDirectionLock dragConstraints={{ left: 0, right: 0 }} dragElastic={{ left: 0.6, right: 0 }} onDragEnd={(_, i) => { if (i.offset.x < -70 || i.velocity.x < -450) fermer(); }}
      initial={{ x: '-102%' }} animate={{ x: 0 }} exit={{ x: '-102%', transition: sortie }} transition={pose} className="absolute inset-y-0 left-0 z-[19] flex w-[min(340px,88%)] touch-pan-y flex-col bg-[#c4122f] text-white outline-none">
      <div className="flex shrink-0 items-center gap-3 px-4 pb-3 pt-4"><Trois ouvert basculer={fermer} /><h2 className="titre text-[24px]">On fait quoi ?</h2></div>
      <button onClick={atelier} className="mx-4 mb-3 flex min-h-16 shrink-0 items-center gap-3 rounded-2xl bg-[#ffd21f] p-2 pr-3 text-left leading-tight text-[#2a0a10]"><Rond a={a} taille={52} className="border-2 border-white" /><span className="min-w-0"><strong className="block text-[18px]">{sien ? a.nom : 'Crée ton compagnon'}</strong><span className="text-[15px]">{sien ? 'Change sa tête ou son caractère' : 'Il remplacera Djôsèf'}</span></span></button>
      <div className="min-h-0 flex-1 overflow-y-auto pb-6">
        {cats.map((c, i) => { const I = ICONES[c.id], o = vue === c.id; return <motion.div key={c.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ ...pose, delay: 0.05 + i * 0.03 }}>
          <button aria-expanded={o} onClick={() => setVue(o ? null : c.id)} className="flex min-h-14 w-full items-center gap-3 px-5 text-left text-[18px] font-bold" style={{ background: o ? '#8f0b20' : 'transparent' }}><I size={24} aria-hidden />{c.nom}<span className="ml-auto text-base font-semibold">{c.ls.length}</span></button>
          <AnimatePresence initial={false}>{o && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0, transition: sortie }} transition={{ ...pose, bounce: 0 }} className="overflow-hidden bg-[#8f0b20]"><div className="grid gap-1.5 px-4 pb-4">
            {c.id === 'cinema' && <div className="rounded-2xl bg-[#2a0a10] p-3.5"><p className="m-0 text-[15px] text-[#ffd21f]">À l'affiche à Rocourt, relevé le 31 décembre</p><ul className="m-0 mt-1.5 grid list-none gap-1.5 p-0 font-semibold leading-tight">{FILMS.map(f => <li key={f}>{f}</li>)}</ul></div>}
            {c.id === 'resto' && <><div role="group" aria-label="Type de cuisine" className="mb-1 flex flex-wrap gap-1.5">{compter(futurs.map(x => x.l)).filter(k => !cuisine || k.id === cuisine).map(k => <button key={k.id} aria-pressed={cuisine === k.id} onClick={() => setCuisine(cuisine === k.id ? null : k.id)} className="h-11 rounded-full px-3.5 font-semibold" style={{ background: cuisine === k.id ? '#ffd21f' : '#fff', color: '#2a0a10' }}>{k.nom} <span className="font-normal">{k.n}</span></button>)}{cuisine && <button onClick={() => setCuisine(null)} className="h-11 rounded-full border-2 border-white px-3.5 font-semibold">Autres cuisines</button>}</div>
              <button onClick={() => surCarte(cuisine)} className="mb-1 min-h-12 rounded-2xl bg-[#ffd21f] px-3.5 font-bold text-[#2a0a10]">{cuisine ? `${nomCuisine(cuisine)} sur la carte` : 'Tous les restos sur la carte'}</button>
              {!cuisine && <p className="m-0 pt-1 font-semibold">Les adresses de Djôsèf</p>}</>}
            {(c.id === 'resto' ? cuisine ? futurs.filter(x => deCuisine(x.l, cuisine)).sort((a, b) => a.l.nom.localeCompare(b.l.nom, 'fr')) : c.ls.filter(x => !x.l.osm) : c.ls).map(({ l, j }) => { const b = badge(l, auj); return <button key={l.id} onClick={() => aller(l, j)} className="min-h-12 rounded-2xl bg-white px-3.5 py-2.5 text-left leading-tight text-[#2a0a10]">{b && <span className="mb-1 inline-block rounded-md bg-[#ffd21f] px-1.5 py-0.5 text-sm font-bold">{b}</span>}<strong className="block">{nomDu(l, j)}</strong><span className="text-[15px]">{l.a || l.seances ? `${long(j)}${l.seances && quand(l, j) ? ', ' + quand(l, j) : ''}` : j === jour ? l.ou : `${l.ou}. Prochain jour : ${long(j)}`}</span></button>; })}
          </div></motion.div>}</AnimatePresence></motion.div>; })}
        <button onClick={question} className="mt-2 flex min-h-14 w-full items-center gap-3 border-t-2 border-white/30 px-5 text-left text-[18px] font-bold"><MessageCircleQuestion size={24} aria-hidden />La question du jour</button>
        <button onClick={profil} className="flex min-h-14 w-full items-center gap-3 px-5 text-left text-[18px] font-bold"><UserRound size={24} aria-hidden />Mon profil</button>
        {VERSION && <p className="mb-0 mt-3 px-5 text-[14px]">Version du {new Date(VERSION).toLocaleString('fr-BE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
      </div></motion.nav></>;
}

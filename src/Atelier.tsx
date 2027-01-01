import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Dices, X } from 'lucide-react';
import { Perso } from './Perso';
import { auHasard, CARACTERES, CHEVEUX, CHOIX, COULEURS, DEPART, nomPropre, PEAUX, type Avatar, type Caractere, type Partie } from './avatar';
import type { Humeur } from './lieux';
import { pose, sortie, vif } from './courbes';
const NOMS: Record<string, string> = { '#fbd9c0': 'très claire', '#f3bc9b': 'claire', '#dca077': 'dorée', '#b87a50': 'mate', '#8d5636': 'brune', '#623a26': 'foncée', '#2a0a10': 'noir', '#6b3a1e': 'brun', '#a8622c': 'châtain', '#e8b64c': 'blond', '#c8401f': 'roux', '#b9b4ae': 'gris', '#ffffff': 'blanc', '#d4508c': 'rose vif', '#c4122f': 'rouge', '#ffd21f': 'jaune', '#1f4e68': 'bleu', '#3f8f5b': 'vert', '#e8743b': 'orange', '#7b4a9e': 'mauve', '#f2a7b8': 'rose' };
const ONGLETS = ['Visage', 'Cheveux', 'Barbe', 'Lunettes', 'Chapeau', 'Tenue', 'Caractère'] as const;
/** Coupe l'aperçu sur la zone qui change, pour que la différence se voie. */
const CADRE: Record<Partie, [number, number]> = { forme: [1, 0], coiffure: [1, 0], barbe: [1.45, -36], lunettes: [1.45, -26], chapeau: [1, 0], tenue: [1, 0] };
function Pieces({ p, a, mettre }: { p: Partie; a: Avatar; mettre: (x: Partial<Avatar>) => void }) {
  return <div role="group" aria-label={p} className="grid grid-cols-3 gap-2">{Object.entries(CHOIX[p]).map(([id, nom]) => { const oui = a[p] === id, essai = { ...a, [p]: id, ...(p === 'coiffure' ? { chapeau: 'aucun' } : {}) } as Avatar, [z, y] = CADRE[p];
    return <button key={id} aria-pressed={oui} onClick={() => mettre({ [p]: id, ...(p === 'coiffure' && a.chapeau === 'voile' ? { chapeau: 'aucun' } : {}) } as Partial<Avatar>)} className="flex flex-col items-center overflow-hidden rounded-2xl border-[3px] bg-white pb-1.5 text-center text-[14px] font-semibold leading-tight" style={{ borderColor: oui ? '#c4122f' : '#2a0a1026' }}>
      <span className="block h-[84px] w-full overflow-hidden" style={{ background: a.fond }}><span className="mx-auto block h-[84px] w-[84px]" style={{ transform: `scale(${z}) translateY(${y / 2.4}px)` }}><Perso humeur="content" a={essai} fige /></span></span><span className="mt-1.5 px-1">{nom}</span></button>; })}</div>;
}
function Teintes({ titre, l, v, mettre }: { titre: string; l: string[]; v: string; mettre: (c: string) => void }) {
  return <fieldset className="m-0 border-0 p-0"><legend className="mb-1.5 p-0 font-bold">{titre}</legend><div className="grid" style={{ gridTemplateColumns: `repeat(${l.length}, minmax(0, 1fr))`, maxWidth: l.length * 50 }}>{l.map(c => <button key={c} aria-label={NOMS[c]} aria-pressed={v === c} onClick={() => mettre(c)} className="grid aspect-square w-full max-w-11 place-items-center rounded-full border-[3px]" style={{ borderColor: v === c ? '#c4122f' : 'transparent' }}><span className="h-[78%] w-[78%] rounded-full border-2 border-[#2a0a10]/40" style={{ background: c }} /></button>)}</div></fieldset>;
}
function Oui({ nom, v, mettre }: { nom: string; v: boolean; mettre: (v: boolean) => void }) {
  return <button aria-pressed={v} onClick={() => mettre(!v)} className="h-11 rounded-full border-2 border-[#2a0a10] px-4 font-semibold" style={{ background: v ? '#2a0a10' : '#fff', color: v ? '#fff' : '#2a0a10' }}>{nom}</button>;
}
export function Atelier({ depart, fermer, garder, reprendre }: { depart: Avatar | null; fermer: () => void; garder: (a: Avatar) => void; reprendre: () => void }) {
  const [a, setA] = useState<Avatar>(depart ?? DEPART), [o, setO] = useState<(typeof ONGLETS)[number]>('Visage'), [humeur, setHumeur] = useState<Humeur>('content'), [manque, setManque] = useState(false), r = useRef<HTMLElement>(null), champ = useRef<HTMLInputElement>(null), corps = useRef<HTMLDivElement>(null), tab = useRef<HTMLDivElement>(null);
  const mettre = (x: Partial<Avatar>) => { setA(v => ({ ...v, ...x })); };
  useEffect(() => { r.current?.focus(); const k = (e: KeyboardEvent) => e.key === 'Escape' && fermer(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { corps.current?.scrollTo(0, 0); tab.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [o]);
  const finir = () => { const nom = a.nom.trim(); if (!nom) { setManque(true); champ.current?.focus(); return; } garder({ ...a, nom }); };
  return <motion.section ref={r} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Créer ton compagnon" initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%', transition: sortie }} transition={{ ...pose, bounce: 0 }} className="absolute inset-0 z-[25] flex flex-col bg-white outline-none">
    <motion.div className="relative shrink-0 overflow-hidden" initial={false} animate={{ backgroundColor: a.fond }} transition={{ duration: .25 }}>
      <button aria-label="Fermer sans garder" onClick={fermer} className="absolute left-3 top-3 z-[1] grid h-12 w-12 place-items-center rounded-full bg-white"><X size={22} /></button>
      <button onClick={() => { setA(auHasard(a)); setHumeur(h => h === 'surpris' ? 'content' : 'surpris'); }} className="absolute right-3 top-3 z-[1] flex h-12 items-center gap-2 rounded-full bg-white px-4 font-bold"><Dices size={22} aria-hidden />Au hasard</button>
      <div className="mx-auto h-[min(27dvh,220px)] w-[min(27dvh,220px)] translate-y-1.5 pt-3"><Perso humeur={humeur} a={a} /></div>
    </motion.div>
    <div className="shrink-0 px-4 pt-3"><input ref={champ} value={a.nom} onChange={e => { setManque(false); mettre({ nom: nomPropre(e.target.value) }); }} aria-label="Nom du compagnon" aria-invalid={manque} aria-describedby={manque ? 'manque' : undefined} placeholder="Donne-lui un nom" autoComplete="off" className="titre h-12 w-full rounded-2xl border-2 bg-white px-4 text-center text-[20px] placeholder:text-[#2a0a10]/60" style={{ borderColor: manque ? '#c4122f' : '#2a0a10' }} />{manque && <p id="manque" role="alert" className="mb-0 mt-1 text-center font-semibold text-[#b00f29]">Il lui faut un nom.</p>}</div>
    <div ref={tab} role="tablist" aria-label="À changer" className="sans-barre flex shrink-0 gap-1 overflow-x-auto px-3 py-2" onKeyDown={e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = ONGLETS[(ONGLETS.indexOf(o) + d + ONGLETS.length) % ONGLETS.length]; setO(n); document.getElementById('o-' + n)?.focus(); } }}>{ONGLETS.map(n => <button key={n} id={'o-' + n} role="tab" aria-selected={o === n} aria-controls="atelier" tabIndex={o === n ? 0 : -1} onClick={() => setO(n)} className="relative h-11 shrink-0 rounded-full px-4 font-bold" style={{ color: o === n ? '#fff' : '#2a0a10' }}>{o === n && <motion.span layoutId="onglet" className="absolute inset-0 rounded-full bg-[#2a0a10]" transition={vif} />}<span className="relative">{n}</span></button>)}</div>
    <div ref={corps} id="atelier" role="tabpanel" aria-labelledby={'o-' + o} className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 pb-4 pt-1">
      {o === 'Visage' && <><Teintes titre="Peau" l={PEAUX} v={a.peau} mettre={peau => mettre({ peau })} /><Pieces p="forme" a={a} mettre={mettre} /><div className="flex flex-wrap gap-2"><Oui nom="Cils" v={a.cils} mettre={cils => mettre({ cils })} /><Oui nom="Taches de rousseur" v={a.taches} mettre={taches => mettre({ taches })} /><Oui nom="Boucles d'oreilles" v={a.anneaux} mettre={anneaux => mettre({ anneaux, ...(anneaux && a.chapeau === 'voile' ? { chapeau: 'aucun' } : {}) })} /></div></>}
      {o === 'Cheveux' && <><Teintes titre="Couleur" l={CHEVEUX} v={a.cheveux} mettre={cheveux => mettre({ cheveux })} /><Pieces p="coiffure" a={a} mettre={mettre} /></>}
      {o === 'Barbe' && <><Pieces p="barbe" a={a} mettre={mettre} /><p className="m-0 text-[15px]">Elle prend la couleur des cheveux.</p></>}
      {o === 'Lunettes' && <Pieces p="lunettes" a={a} mettre={mettre} />}
      {o === 'Chapeau' && <><Teintes titre="Couleur" l={COULEURS} v={a.couleurChapeau} mettre={couleurChapeau => mettre({ couleurChapeau })} /><Pieces p="chapeau" a={a} mettre={mettre} /></>}
      {o === 'Tenue' && <><Teintes titre="Couleur" l={COULEURS} v={a.couleurTenue} mettre={couleurTenue => mettre({ couleurTenue })} /><Pieces p="tenue" a={a} mettre={mettre} /><Teintes titre="Fond" l={COULEURS} v={a.fond} mettre={fond => mettre({ fond })} /></>}
      {o === 'Caractère' && <div role="group" aria-label="Caractère" className="grid gap-2">{(Object.keys(CARACTERES) as Caractere[]).map(c => { const x = CARACTERES[c], oui = a.caractere === c; return <button key={c} aria-pressed={oui} onClick={() => { mettre({ caractere: c }); setHumeur(c === 'raleur' ? 'raleur' : c === 'romantique' ? 'touche' : c === 'gourmand' ? 'moqueur' : 'content'); }} className="rounded-2xl border-[3px] px-4 py-3 text-left leading-snug" style={{ borderColor: oui ? '#c4122f' : '#2a0a1026' }}><strong className="block text-[18px]">{x.nom}</strong><span className="block">{x.dit}</span><span className="mt-1 block font-semibold">« {x.intros[0]} »</span></button>; })}</div>}
      {depart && <button onClick={reprendre} className="h-11 justify-self-center px-4 font-semibold underline">Reprendre Djôsèf</button>}
    </div>
    <div className="shrink-0 border-t-2 border-[#2a0a10]/15 px-4 py-3"><button onClick={finir} className="btn w-full bg-[#c4122f] text-white" style={{ minHeight: 52 }}>Garder</button></div>
  </motion.section>;
}

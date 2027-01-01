import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import { Perso, Rond } from './Perso';
import { aSaFacon, parGout, type Avatar } from './avatar';
import { ThinkingLoader } from './vendor/affectui/thinking-loader';
import { TypingText } from '@/registry/primitives/texts/typing';
import { Send } from '@/registry/icons/send';
import { badge, CHOISIS, dispo, gratuit, LIEUX, type Humeur, type Lieu } from './lieux';
import { demander } from './cerveau';
import { pose, sortie } from './courbes';
/** Ses idées du jour : ce qui va disparaître d'abord, et avant tout ce qu'il aime. */
export const idees = (jour: string, auj: string, av?: Avatar) => { const ls = CHOISIS.filter(l => dispo(l, jour)).sort((a, b) => (badge(a, auj) ? a.a! : '9').localeCompare(badge(b, auj) ? b.a! : '9')); return av ? parGout(av, ls, l => gratuit(l, jour)) : ls; };
/** Au repos, une simple tête dans un rond. */
export function Tete({ appeler, signe, a }: { appeler: () => void; signe: boolean; a: Avatar }) {
  return <motion.button onClick={appeler} aria-label={`Appeler ${a.nom}${signe ? ', une idée t\'attend' : ''}`} whileTap={{ scale: 0.92 }} className="relative h-14 w-14 shrink-0 rounded-full border-2 border-white">
    <Rond a={a} taille={52} />
    {signe && <span aria-hidden className="absolute -right-0.5 -top-0.5 h-4 w-4 rounded-full border-2 border-white bg-[#ffd21f]" />}</motion.button>;
}
export function Compagnon({ a, atelier, sien, jour, auj, fermer, montrer }: { a: Avatar; atelier: () => void; sien: boolean; jour: string; auj: string; fermer: () => void; montrer: (l: Lieu) => void }) {
  const ls = useRef(idees(jour, auj, a)).current, [n, setN] = useState(0), [saisie, setSaisie] = useState(''), [pense, setPense] = useState(false), [parle, setParle] = useState(true), calme = useReducedMotion(), b = useRef<HTMLElement>(null);
  const [dit, setDit] = useState<{ texte: string; humeur: Humeur; lieu: Lieu | null; serieux?: boolean }>(() => ls[0] ? { texte: aSaFacon(a, ls[0].phrase, 0), humeur: ls[0].humeur, lieu: ls[0] } : { texte: "Rien ce jour-là, valet. Regarde le lendemain.", humeur: 'raleur', lieu: null });
  useEffect(() => { b.current?.focus(); const k = (e: KeyboardEvent) => e.key === 'Escape' && fermer(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  useEffect(() => { if (pense) return; setParle(true); const t = setTimeout(() => setParle(false), Math.min(2600, dit.texte.length * 18)); return () => clearTimeout(t); }, [dit, pense]);
  const autre = () => { const i = (n + 1) % ls.length; setN(i); setDit({ texte: aSaFacon(a, ls[i].phrase, i), humeur: ls[i].humeur, lieu: ls[i] }); };
  const envoyer = async () => {
    const t = saisie.trim(); if (!t || pense) return; setPense(true); setSaisie('');
    try { const r = await demander(t, jour, auj, a); setDit({ texte: r.texte, humeur: r.humeur as Humeur, serieux: r.serieux, lieu: LIEUX.find(l => l.id === r.lieu) ?? null }); }
    catch (e: any) { setSaisie(t); setDit({ humeur: 'raleur', lieu: null, texte: e?.code === 'absent' ? "Ici, je peux seulement te donner mes idées. Pour discuter, ouvre-moi depuis Claude." : e?.code === 'not_granted' ? 'Il faut autoriser la page à utiliser Claude pour que je réponde.' : e?.code === 'rate_limited' ? 'Doucement, valet. Réessaie dans un moment.' : "J'ai pas su répondre. Ta question est restée dans le champ." }); }
    setPense(false);
  };
  return <>
    <motion.div aria-hidden onClick={fermer} className="absolute inset-0 z-[14] bg-[#2a0a10]/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: sortie }} />
    <motion.section ref={b} tabIndex={-1} role="dialog" aria-modal="true" aria-label={a.nom} className="absolute inset-x-0 bottom-0 z-[15] outline-none" initial={{ y: '105%' }} animate={{ y: 0 }} exit={{ y: '105%', transition: sortie }} transition={pose}>
      <motion.div layout={!calme} transition={pose} className="relative z-[1] mx-4 mb-3 rounded-[20px] bg-white p-4">
        {pense ? <ThinkingLoader phases={['Je réfléchis', "Je regarde l'agenda", 'Je demande à mon cousin']} interval={1800} variant="plain" /> : <motion.div layout="position">
          <p className="sr-only" aria-live="polite">{dit.texte}</p>
          <div aria-hidden className="grid max-h-44 overflow-y-auto pr-8 text-[17px]"><span className="invisible col-start-1 row-start-1 whitespace-pre-wrap">{dit.texte}</span><span className="col-start-1 row-start-1 whitespace-pre-wrap">{calme ? dit.texte : <TypingText key={dit.texte} text={dit.texte} duration={14} />}</span></div>
          {!dit.serieux && <div className="mt-3 flex gap-2">{dit.lieu && <button className="btn flex-1 bg-[#c4122f] text-white" onClick={() => montrer(dit.lieu!)}>Montre-moi</button>}{ls.length > 1 && <button className="btn flex-1 bg-[#ffd21f]" onClick={autre}>Autre idée</button>}</div>}
        </motion.div>}
        <button aria-label="Fermer" onClick={fermer} className="absolute right-1 top-1 grid h-11 w-11 place-items-center"><X size={20} /></button>
        <svg aria-hidden width="30" height="16" className="absolute -bottom-[15px] left-1/2 -ml-[15px]"><path d="M0 0L15 15L30 0" fill="#fff" /></svg>
      </motion.div>
      <div className="mx-auto h-[150px] w-[150px]"><Perso humeur={dit.humeur} parle={parle && !pense} a={a} /></div>
      <button onClick={atelier} className="absolute bottom-[92px] right-4 h-11 rounded-full bg-white px-4 font-bold">{sien ? 'Modifier' : 'Crée le tien'}</button>
      <form className="flex gap-2 bg-[#c4122f] p-4" onSubmit={e => { e.preventDefault(); envoyer(); }}><input value={saisie} onChange={e => setSaisie(e.target.value)} aria-label={`Demande à ${a.nom}`} placeholder="Demande-lui quelque chose" className="h-12 min-w-0 flex-1 rounded-full bg-white px-4" /><button disabled={pense || !saisie.trim()} aria-label="Envoyer" className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-[#ffd21f] disabled:opacity-60"><Send size={22} animateOnTap /></button></form>
    </motion.section></>;
}

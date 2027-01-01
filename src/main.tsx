import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import NumberFlow from '@number-flow/react';
import { Heart, X } from 'lucide-react';
import { Route } from '@/registry/icons/route';
import { Carte } from './carte/Carte';
import type { Point } from './carte/Repere';
import { Trois, Volet } from './Volet';
import { ICONES } from './icones';
import { Billet, Feuille, Liste, Question, Soiree } from './Feuilles';
import { Compagnon, idees, Tete } from './Compagnon';
import { Atelier } from './Atelier';
import { Grande, Vignette } from './Photo';
import { Disponible, Inviter, MonProfil, Recue } from './Ensemble';
import { garderCriteres, garderProfil, lireLien, lireProfil, type Profil } from './ensemble';
import { DJOSEF, garderAvatar, lireAvatar, type Avatar } from './avatar';
import { badge, CATS, direct, dispo, gratuit, LIEUX, nomDu, ouvert as estOuvert, prixDu, prochain, quand, seancesDu, type Lieu } from './lieux';
import { compter, deCuisine, estResto, nomCuisine } from './cuisines';
import { court, date, iso, long, plus } from './dates';
import { pose, sortie, vif } from './courbes';
import { surveiller } from './version';
import './style.css';
const CLE = 'djosef-soiree-v1';
type Garde = { jour: string; ids: string[]; debut: number };
const maintenant = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
function App() {
  const [auj, setAuj] = useState(() => iso(new Date())), [h, setH] = useState(maintenant);
  const maj = () => { setAuj(iso(new Date())); setH(maintenant()); };
  useEffect(() => { const t = setInterval(maj, 30e3); document.addEventListener('visibilitychange', maj); return () => { clearInterval(t); document.removeEventListener('visibilitychange', maj); }; }, []);
  const garde = useRef<Garde | null>((() => { try { const g = JSON.parse(localStorage.getItem(CLE)!); return g && g.jour >= iso(new Date()) && Array.isArray(g.ids) ? g : null; } catch { return null; } })()).current;
  const [jour, setJour] = useState(garde?.ids.length ? garde.jour : auj), [ids, setIds] = useState<string[]>(garde?.ids.filter(i => LIEUX.some(l => l.id === i)) ?? []), [debut, setDebut] = useState(garde?.debut ?? 18);
  const [actif, setActif] = useState<string | null>(null), [ouvert, setOuvert] = useState<null | 'volet' | 'compagnon' | 'soiree' | 'billet' | 'question' | 'liste' | 'atelier' | 'photo' | 'inviter' | 'recue' | 'profil' | 'dispo'>(null), [filtre, setFiltre] = useState('tout'), [liste, setListe] = useState<string[]>([]), [secours, setSecours] = useState(false);
  useEffect(() => { try { localStorage.setItem(CLE, JSON.stringify({ jour, ids, debut })); } catch { /* non gardé */ } }, [jour, ids, debut]);
  useEffect(() => { if (jour < auj) setJour(auj); }, [auj]);
  const [mien, setMien] = useState<Avatar | null>(lireAvatar), a = mien ?? DJOSEF;
  const [profil, setProfil] = useState<Profil | null>(lireProfil), [suite, setSuite] = useState<'dispo' | null>(null), [invit, setInvit] = useState<ReturnType<typeof lireLien>>(null);
  useEffect(() => { const ouvrir = () => { const i = lireLien(location.hash, id => LIEUX.some(l => l.id === id), iso(new Date())); if (!i) return; setInvit(i); setActif(null); setOuvert('recue'); history.replaceState(null, '', location.pathname + location.search); }; ouvrir(); addEventListener('hashchange', ouvrir); return () => removeEventListener('hashchange', ouvrir); }, []);
  const bande = useRef<HTMLDivElement>(null);
  useEffect(() => { bande.current?.querySelector('[aria-pressed=true]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }, [jour]);
  const choisis = ids.map(i => LIEUX.find(l => l.id === i)!), lieu = LIEUX.find(l => l.id === actif);
  const [cuisine, setCuisine] = useState<string | null>(null), [ouverts, setOuverts] = useState(false), seulOuverts = ouverts && jour === auj;
  const vivants = useMemo(() => new Set(jour === auj ? LIEUX.filter(l => direct(l, auj, h)?.etat === 'direct').map(l => l.id) : []), [jour, auj, h]), moment = lieu && jour === auj ? direct(lieu, auj, h) : null;
  useEffect(() => { if (filtre === 'direct' && !vivants.size) setFiltre('tout'); }, [vivants, filtre]);
  const points: Point[] = useMemo(() => LIEUX.filter(l => dispo(l, jour) && (!l.osm || filtre === 'resto' || ids.includes(l.id) || l.id === actif) && (filtre === 'tout' || ids.includes(l.id) || l.id === actif || (filtre === 'direct' ? vivants.has(l.id) : filtre === 'gratuit' ? gratuit(l, jour) : filtre === 'resto' ? deCuisine(l, cuisine) && (!seulOuverts || estOuvert(l, auj, h) === true) : l.cat === filtre))).map(l => ({ id: l.id, nom: nomDu(l, jour), cat: l.cat, lng: l.lng, lat: l.lat, x: l.x, y: l.y, rang: ids.indexOf(l.id) + 1, presse: !!badge(l, auj) && l.a! <= plus(auj, 3), bat: vivants.has(l.id) })), [jour, ids, auj, filtre, actif, vivants, cuisine, seulOuverts, seulOuverts && h]);
  const trajet = useMemo(() => ids.map(i => points.find(p => p.id === i)).filter((p): p is Point => !!p), [ids, points]);
  const aller = (l: Lieu, j = jour) => { setJour(j); setActif(l.id); setOuvert(null); };
  const b = lieu && badge(lieu, auj), dedans = !!lieu && ids.includes(lieu.id), lien = lieu && (seancesDu(lieu, jour)[0]?.lien ?? lieu.lien);
  const occupe = useRef(false); occupe.current = !!ouvert && ouvert !== 'volet';
  useEffect(() => surveiller(() => !occupe.current), []);
  const feuille = ouvert && !['volet', 'compagnon', 'atelier'].includes(ouvert) && (ouvert !== 'photo' || lieu);
  return <main className="relative mx-auto h-dvh w-full max-w-[520px] overflow-hidden">
    <h1 className="sr-only">Djôsèf, sortir à Liège</h1>
    <Carte points={points} actif={actif} trajet={trajet} choisir={setActif} lister={l => { setListe(l); setOuvert('liste'); }} signaler={setSecours} />
    <div className="absolute inset-x-3 top-3 z-[5] flex gap-2">
      <Trois ouvert={false} basculer={() => setOuvert('volet')} />
      <div ref={bande} role="group" aria-label="Jour" className="sans-barre flex h-14 min-w-0 flex-1 gap-1 overflow-x-auto rounded-[18px] bg-[#2a0a10] p-1 text-white">
        {Array.from({ length: 31 }, (_, i) => plus(auj, i)).map(j => <button key={j} aria-pressed={j === jour} aria-label={long(j)} onClick={() => { setJour(j); if (lieu && !dispo(lieu, j)) setActif(null); }} className="relative h-12 w-12 shrink-0 rounded-[14px] leading-tight" style={{ color: j === jour ? '#2a0a10' : '#fff' }}>
          {j === jour && <motion.span layoutId="jour" className="absolute inset-0 rounded-[14px] bg-[#ffd21f]" transition={vif} />}<span className="relative block text-[13px]">{j === auj ? 'auj.' : court(j)}</span><span className="relative block text-[17px] font-bold">{date(j).getDate()}</span></button>)}
      </div>
    </div>
    <div role="group" aria-label="Filtrer" className="sans-barre absolute inset-x-0 top-[76px] z-[4] flex gap-1.5 overflow-x-auto px-3 py-1">
      {[{ id: 'tout', nom: 'Tout' }, ...(vivants.size ? [{ id: 'direct', nom: 'En ce moment' }] : []), { id: 'gratuit', nom: 'Gratuit' }, ...CATS.filter(c => c.id !== 'ephemere').map(c => ({ id: c.id as string, nom: c.court ?? c.nom }))].filter(c => c.id === 'tout' || c.id === 'direct' || c.id === filtre || LIEUX.some(l => dispo(l, jour) && (c.id === 'gratuit' ? gratuit(l, jour) : l.cat === c.id))).map(c => { const I = ICONES[c.id], a = filtre === c.id; return <button key={c.id} aria-pressed={a} onClick={() => { setFiltre(c.id); setActif(null); setCuisine(null); }} className="flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 border-[#2a0a10] px-3 text-[15px] font-bold" style={{ background: a ? '#2a0a10' : '#fff', color: a ? '#fff' : '#2a0a10' }}><I size={17} aria-hidden className={c.id === 'direct' ? 'coeur-seul' : undefined} />{c.nom}</button>; })}
    </div>
    {filtre === 'resto' && <div role="group" aria-label="Type de cuisine" className="sans-barre absolute inset-x-0 top-[124px] z-[4] flex gap-1.5 overflow-x-auto px-3 py-1">
      {[...(jour === auj ? [{ id: 'ouvert', nom: 'Ouvert maintenant', n: 0 }] : []), { id: '', nom: 'Toutes', n: 0 }, ...compter(LIEUX.filter(l => estResto(l) && dispo(l, jour) && (!seulOuverts || estOuvert(l, auj, h) === true))).sort((x, y) => +(y.id === cuisine) - +(x.id === cuisine))].map(c => { const o = c.id === 'ouvert', a = o ? ouverts : (cuisine ?? '') === c.id; return <button key={c.id} aria-pressed={a} onClick={() => { setActif(null); if (o) setOuverts(!ouverts); else setCuisine(c.id || null); }} className="h-11 shrink-0 rounded-full border-2 border-[#2a0a10] px-3.5 text-[15px] font-bold" style={{ background: a ? '#ffd21f' : '#fff' }}>{c.nom}{c.n > 0 && <span className="ml-1.5 font-semibold">{c.n}</span>}</button>; })}
    </div>}
    {secours && <p style={{ marginTop: filtre === 'resto' ? 48 : 0 }} className="absolute left-3 top-[130px] z-[4] m-0 rounded-lg bg-[#2a0a10]/80 px-2 py-1 text-[13px] text-white">Carte simplifiée</p>}
    <div className="absolute inset-x-3 bottom-3 z-[5]">
      <AnimatePresence mode="popLayout">{lieu && <motion.article key={lieu.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 24, opacity: 0, transition: sortie }} transition={pose} className="relative mb-3 rounded-[20px] bg-white p-4">
        <div className="flex items-start gap-3"><div className="min-w-0 flex-1">
        {moment && <span className="mb-1.5 mr-1.5 inline-flex items-center gap-1.5 rounded-md bg-[#c4122f] px-2 py-0.5 text-[15px] font-bold text-white"><Heart size={14} fill="#fff" aria-hidden className="coeur-seul" />{moment.etat === 'direct' ? 'En ce moment' : `Commence dans ${moment.minutes} min`}</span>}
        {b && <span className="mb-1.5 inline-block rounded-md bg-[#ffd21f] px-2 py-0.5 text-[15px] font-bold">{b}</span>}
        <h2 className="titre m-0 text-[21px]">{nomDu(lieu, jour)}</h2>
        <p className="m-0 mt-1.5">{nomDu(lieu, jour) !== lieu.nom ? `${lieu.nom}, ` : ''}{lieu.ou}</p>
        <p className="m-0 font-semibold">{quand(lieu, jour)}</p>{prixDu(lieu, jour) && <p className="m-0">{prixDu(lieu, jour)}</p>}
        {lieu.cuisines && <p className="m-0">{lieu.cuisines.filter(c => c !== 'halal' && c !== 'autre').map(nomCuisine).join(', ')}</p>}
        {lieu.cuisines?.includes('halal') && <p className="m-0 font-semibold">Annoncé halal, à confirmer sur place</p>}
        </div><Vignette l={lieu} ouvrir={() => setOuvert('photo')} /></div>
        {lieu.osm && <p className="mb-0 mt-2 text-[14px] leading-snug">Infos <a href={lieu.source} target="_blank" rel="noopener" className="text-[#b00f29]">OpenStreetMap</a>, mises à jour en {new Date(lieu.verifie + '-15').toLocaleDateString('fr-BE', { month: 'long', year: 'numeric' })}. {lieu.tel ? "Appelle avant d'y aller." : "Vérifie avant d'y aller."}</p>}
        <div className="mt-3 flex gap-2">
          <button className="btn flex-1 bg-[#c4122f] text-white" onClick={() => dedans ? setOuvert('soiree') : setIds([...ids, lieu.id])}>{dedans ? 'Ma soirée' : 'Ajouter'}</button>
          {lieu.tel && <a href={`tel:${lieu.tel}`} className="btn grid flex-1 place-items-center bg-[#ffd21f] text-[#2a0a10] no-underline">Appeler</a>}
          {lien && !lieu.tel && <a href={lien} target="_blank" rel="noopener" className="btn grid flex-1 place-items-center bg-[#ffd21f] text-[#2a0a10] no-underline">{lieu.billets ? 'Réserver' : 'Infos'}</a>}
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lieu.osm && lieu.ou.startsWith('Adresse') ? `${lieu.lat},${lieu.lng}` : lieu.seances || lieu.cat === 'theatre' ? lieu.adresse : `${lieu.nom}, ${lieu.adresse}`)}`} target="_blank" rel="noopener" className="btn grid flex-1 place-items-center border-2 border-[#2a0a10] text-[#2a0a10] no-underline">Y aller</a>
        </div>
        <button aria-label="Fermer la fiche" onClick={() => setActif(null)} className="absolute -top-6 right-3 grid h-11 w-11 place-items-center rounded-full border-2 border-[#2a0a10] bg-white"><X size={20} /></button>
      </motion.article>}</AnimatePresence>
      <div className="flex items-center justify-between">
        <button onClick={() => setOuvert('soiree')} aria-label={`Ma soirée, ${ids.length} étape${ids.length > 1 ? 's' : ''}`} className="flex h-14 items-center gap-2 rounded-full bg-[#ffd21f] px-5 font-bold"><Route key={ids.length} size={22} animate={ids.length > 0} />Ma soirée{ids.length > 0 && <NumberFlow value={ids.length} />}</button>
        <Tete a={a} appeler={() => { setActif(null); setOuvert('compagnon'); }} signe={idees(jour, auj).some(l => badge(l, auj) && l.a! <= plus(auj, 2))} />
      </div>
    </div>
    <AnimatePresence>{ouvert === 'volet' && <Volet key="v" auj={auj} jour={jour} fermer={() => setOuvert(null)} aller={aller} question={() => setOuvert('question')} profil={() => { setSuite(null); setOuvert('profil'); }} surCarte={c => { setFiltre('resto'); setCuisine(c); setOuverts(false); setActif(null); setOuvert(null); }} a={a} sien={!!mien} atelier={() => setOuvert('atelier')} />}</AnimatePresence>
    <AnimatePresence>{ouvert === 'compagnon' && <Compagnon key="c" a={a} sien={!!mien} atelier={() => setOuvert('atelier')} jour={jour} auj={auj} fermer={() => setOuvert(null)} montrer={l => aller(l, prochain(l, jour) ?? jour)} />}</AnimatePresence>
    <AnimatePresence>
      {feuille && <motion.div key="f" aria-hidden onClick={() => setOuvert(null)} className="absolute inset-0 z-10 bg-[#2a0a10]/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: sortie }} />}
      {feuille && <Feuille key={ouvert} titre={{ soiree: 'Ma soirée', billet: 'Ton programme', question: 'La question du jour', liste: `${liste.length} adresses ici`, photo: lieu?.nom ?? '', inviter: 'Inviter', recue: 'Une invitation', profil: 'Mon profil', dispo: 'Me montrer dispo' }[ouvert as string]!} fermer={() => setOuvert(null)}>
        {ouvert === 'inviter' ? <Inviter ls={choisis} jour={jour} debut={debut} avatar={mien} profil={profil} dispo={() => { if (profil) setOuvert('dispo'); else { setSuite('dispo'); setOuvert('profil'); } }} />
          : ouvert === 'recue' && invit ? <Recue i={invit} ls={typeof invit === 'string' ? [] : invit.ids.map(x => LIEUX.find(l => l.id === x)!)} remplace={ids.length > 0} garder={() => { if (typeof invit === 'string') return; setJour(invit.jour); setIds(invit.ids); setDebut(invit.debut); setOuvert('soiree'); }} />
          : ouvert === 'profil' ? <MonProfil p={profil} garder={p => { garderProfil(p); setProfil(p); setOuvert(suite); setSuite(null); }} effacer={() => { garderProfil(null); garderCriteres(null); setProfil(null); setOuvert(null); }} />
          : ouvert === 'dispo' && profil ? <Disponible ls={choisis} jour={jour} debut={debut} profil={profil} avatar={a} modifier={() => { setSuite('dispo'); setOuvert('profil'); }} garder={garderCriteres} />
          : ouvert === 'photo' ? <Grande l={lieu!} /> : ouvert === 'soiree' ? <Soiree ls={choisis} jour={jour} debut={debut} setDebut={setDebut} ranger={l => setIds(l.map(x => x.id))} inviter={() => setOuvert('inviter')} valider={() => setOuvert('billet')} /> : ouvert === 'billet' ? <Billet ls={choisis} jour={jour} debut={debut} /> : ouvert === 'liste' ? <Liste ls={liste.map(i => LIEUX.find(l => l.id === i)!)} jour={jour} aller={l => aller(l)} /> : <Question a={a} />}
      </Feuille>}
    </AnimatePresence>
    <AnimatePresence>{ouvert === 'atelier' && <Atelier key="a" depart={mien} fermer={() => setOuvert(null)} garder={x => { garderAvatar(x); setMien(x); setOuvert('compagnon'); }} reprendre={() => { garderAvatar(null); setMien(null); setOuvert(null); }} />}</AnimatePresence>
  </main>;
}
createRoot(document.getElementById('root')!).render(<MotionConfig reducedMotion="user"><App /></MotionConfig>);

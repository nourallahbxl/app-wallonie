import { useState, type ReactNode } from 'react';
import { Link2, MessageCircle, Radio, UserPlus } from 'lucide-react';
import { Rond } from './Perso';
import { nomPropre, type Avatar } from './avatar';
import { AIME, AMBIANCES, AVEC, BUTS, ecrireLien, GENRES, lireCriteres, validerProfil, type Criteres, type Invitation, type Profil } from './ensemble';
import { derouler, nomDu, type Lieu } from './lieux';
import { heure, long } from './dates';
const Puce = ({ oui, clic, children }: { oui: boolean; clic: () => void; children: ReactNode }) => <button type="button" aria-pressed={oui} onClick={clic} className="min-h-11 rounded-full border-2 border-[#2a0a10] px-3.5 font-semibold" style={{ background: oui ? '#2a0a10' : '#fff', color: oui ? '#fff' : '#2a0a10' }}>{children}</button>;
const Bloc = ({ titre, aide, children }: { titre: string; aide?: string; children: ReactNode }) => <fieldset className="m-0 border-0 p-0"><legend className="mb-1.5 p-0 text-[17px] font-bold">{titre}</legend>{aide && <p className="mb-2 mt-0 text-[15px]">{aide}</p>}{children}</fieldset>;
const CHAMP = 'h-12 w-full rounded-2xl border-2 border-[#2a0a10] bg-white px-4';
const Bientot = () => <span className="rounded-md bg-[#2a0a10] px-2 py-0.5 text-[13px] font-bold text-white">Bientôt</span>;
function Choix({ I, titre, dit, bientot, clic, href, fond = '#ffe88f' }: { I: typeof Link2; titre: string; dit: string; bientot?: boolean; clic?: () => void; href?: string; fond?: string }) {
  const c = 'flex min-h-16 w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-left leading-snug text-[#2a0a10] no-underline', x = <><I size={26} aria-hidden className="shrink-0" /><span className="min-w-0 flex-1"><strong className="block text-[18px]">{titre}</strong><span className="text-[15px]">{dit}</span></span>{bientot && <Bientot />}</>;
  return href ? <a href={href} target="_blank" rel="noopener" onClick={clic} className={c} style={{ background: fond }}>{x}</a> : clic ? <button onClick={clic} className={c} style={{ background: fond }}>{x}</button> : <div className={c} style={{ background: '#f4efe9' }}>{x}</div>;
}
const Etapes = ({ ls, jour, debut }: { ls: Lieu[]; jour: string; debut: number }) => <ol className="m-0 grid list-none gap-2 p-0">{derouler(ls, jour, debut).etapes.map(e => <li key={e.l.id} className="flex gap-3 rounded-2xl border-2 border-[#2a0a10] px-3.5 py-2.5"><span className="w-12 shrink-0 font-bold">{e.souci ? '' : heure(e.h)}</span><span className="min-w-0 leading-snug"><strong className="block">{nomDu(e.l, jour)}</strong><span className="text-[15px]">{e.souci ?? e.l.ou}</span></span></li>)}</ol>;
/** Le bouton Inviter : WhatsApp marche tout de suite, le reste attend les comptes. */
export function Inviter({ ls, jour, debut, avatar, profil, dispo }: { ls: Lieu[]; jour: string; debut: number; avatar: Avatar | null; profil: Profil | null; dispo: () => void }) {
  const [de, setDe] = useState(() => { try { return profil?.prenom ?? localStorage.getItem('djosef-prenom') ?? ''; } catch { return profil?.prenom ?? ''; } }), [copie, setCopie] = useState<'' | 'oui' | 'non'>('');
  const lien = ecrireLien(location.href, { de: nomPropre(de).trim(), jour, debut, ids: ls.map(l => l.id), avatar }), texte = `Ça te dit ${long(jour)} ?\n${derouler(ls, jour, debut).etapes.map(e => `${e.souci ? '' : heure(e.h) + ' '}${nomDu(e.l, jour)}`).join('\n')}\nRegarde le programme et réponds-moi :\n${lien}`;
  const retenir = () => { try { localStorage.setItem('djosef-prenom', nomPropre(de).trim()); } catch { /* non gardé */ } };
  const copier = async () => { retenir(); try { await navigator.clipboard.writeText(lien); setCopie('oui'); } catch { setCopie('non'); } };
  return <div className="grid gap-2.5">
    <label className="mb-1 block"><span className="mb-1.5 block font-bold">Ton prénom, pour l'invitation</span><input value={de} onChange={e => setDe(nomPropre(e.target.value))} autoComplete="given-name" placeholder="Facultatif" className={CHAMP} /></label>
    <Choix I={MessageCircle} titre="Envoyer par WhatsApp" dit="Ton ami ouvre le lien, sans compte" href={`https://wa.me/?text=${encodeURIComponent(texte)}`} clic={retenir} fond="#ffd21f" />
    <Choix I={Link2} titre="Copier le lien" dit="Pour Messenger, Instagram ou un SMS" clic={copier} />
    <p role="status" className="m-0 font-semibold empty:hidden">{copie === 'oui' ? 'Lien copié.' : copie === 'non' ? 'Copie impossible ici. Passe par WhatsApp.' : ''}</p>
    {copie === 'non' && <input readOnly value={lien} onFocus={e => e.target.select()} aria-label="Lien d'invitation" className={CHAMP} />}
    <Choix I={UserPlus} titre="Inviter un ami de l'app" dit="Il reçoit l'invitation ici" bientot />
    <Choix I={Radio} titre="Me montrer dispo" dit="Prépare tes critères pour trouver quelqu'un" bientot clic={dispo} />
  </div>;
}
/** Ce que voit l'ami qui ouvre le lien. */
export function Recue({ i, ls, remplace, garder }: { i: Invitation | 'passee' | 'illisible'; ls: Lieu[]; remplace: boolean; garder: () => void }) {
  if (typeof i === 'string') return <p className="m-0">{i === 'passee' ? "Cette soirée est déjà passée. Demande-lui la prochaine." : "Ce lien est incomplet. Demande à ton ami de te le renvoyer."}</p>;
  return <div className="grid gap-4">
    <div className="flex items-center gap-3">{i.avatar && <Rond a={i.avatar} taille={72} />}<p className="m-0 text-[17px] leading-snug"><strong>{i.de || i.avatar?.nom || 'Un ami'}</strong> t'invite {long(i.jour)}.</p></div>
    <Etapes ls={ls} jour={i.jour} debut={i.debut} />
    <div className="grid gap-2"><a href={`https://wa.me/?text=${encodeURIComponent(`Je viens ${long(i.jour)} ! On se retrouve à ${heure(derouler(ls, i.jour, i.debut).etapes[0]?.h ?? i.debut)}.`)}`} target="_blank" rel="noopener" className="btn grid place-items-center bg-[#c4122f] text-white no-underline">Je viens, répondre sur WhatsApp</a>
      <button onClick={garder} className="btn bg-[#ffd21f]">Mettre dans Ma soirée</button>{remplace && <p className="m-0 text-center text-[15px]">Ça remplacera ton programme actuel.</p>}</div></div>;
}
export function MonProfil({ p, garder, effacer }: { p: Profil | null; garder: (p: Profil) => void; effacer: () => void }) {
  const an = new Date().getFullYear(), [x, setX] = useState({ prenom: p?.prenom ?? '', annee: p?.annee ?? 0, genre: p?.genre ?? '' as Profil['genre'] | '', metier: p?.metier ?? '', aime: p?.aime ?? [] as string[], bio: p?.bio ?? '' }), [adulte, setAdulte] = useState(!!p), [err, setErr] = useState('');
  const met = (y: Partial<typeof x>) => { setErr(''); setX(v => ({ ...v, ...y })); };
  const finir = () => { const r = validerProfil({ v: 1, ...x }); if (r && adulte) garder(r); else setErr(!x.prenom.trim() ? 'Il manque ton prénom.' : !x.annee ? 'Il manque ton année de naissance.' : !x.genre ? 'Choisis femme, homme ou autre.' : 'Confirme que tu as 18 ans ou plus.'); };
  return <div className="grid gap-5">
    <p className="m-0">Ton profil sert à trouver des gens qui te correspondent. Il reste sur ton téléphone pour l'instant.</p>
    <label><span className="mb-1.5 block text-[17px] font-bold">Prénom</span><input value={x.prenom} onChange={e => met({ prenom: nomPropre(e.target.value) })} autoComplete="given-name" className={CHAMP} /></label>
    <label><span className="mb-1.5 block text-[17px] font-bold">Année de naissance</span><select value={x.annee || ''} onChange={e => met({ annee: +e.target.value })} className={CHAMP}><option value="">Choisis</option>{Array.from({ length: 83 }, (_, i) => an - 18 - i).map(a => <option key={a}>{a}</option>)}</select></label>
    <Bloc titre="Tu es"><div className="flex flex-wrap gap-2">{Object.entries(GENRES).map(([k, n]) => <Puce key={k} oui={x.genre === k} clic={() => met({ genre: k as Profil['genre'] })}>{n}</Puce>)}</div></Bloc>
    <label><span className="mb-1.5 block text-[17px] font-bold">Ton métier</span><input value={x.metier} maxLength={40} onChange={e => met({ metier: e.target.value })} placeholder="Facultatif" className={CHAMP} /></label>
    <Bloc titre="Ce que tu aimes" aide={`Choisis-en 8 au plus. ${x.aime.length} sur 8.`}><div className="flex flex-wrap gap-2">{AIME.map(n => { const oui = x.aime.includes(n); return <Puce key={n} oui={oui} clic={() => { if (oui || x.aime.length < 8) met({ aime: oui ? x.aime.filter(v => v !== n) : [...x.aime, n] }); }}>{n}</Puce>; })}</div></Bloc>
    <label><span className="mb-1.5 block text-[17px] font-bold">Une phrase sur toi</span><textarea value={x.bio} maxLength={140} rows={3} onChange={e => met({ bio: e.target.value })} placeholder="Facultatif. N'écris ni ton adresse ni ton numéro." className="w-full rounded-2xl border-2 border-[#2a0a10] bg-white px-4 py-3" /></label>
    <label className="flex min-h-11 items-center gap-3 font-semibold"><input type="checkbox" checked={adulte} onChange={e => { setErr(''); setAdulte(e.target.checked); }} className="h-6 w-6 shrink-0 accent-[#c4122f]" />J'ai 18 ans ou plus</label>
    {err && <p role="alert" className="m-0 font-semibold text-[#b00f29]">{err}</p>}
    <button onClick={finir} className="btn bg-[#c4122f] text-white">Garder mon profil</button>
    {p && <button onClick={effacer} className="h-11 font-semibold underline">Effacer mon profil et mes critères</button>}
  </div>;
}
export function Disponible({ ls, jour, debut, profil, avatar, modifier, garder }: { ls: Lieu[]; jour: string; debut: number; profil: Profil; avatar: Avatar; modifier: () => void; garder: (c: Criteres) => void }) {
  const [c, setC] = useState<Criteres>(lireCriteres), [ok, setOk] = useState(false), met = (y: Partial<Criteres>) => { setOk(false); setC(v => ({ ...v, ...y })); }, bascule = <T,>(l: T[], v: T) => l.includes(v) ? l.filter(x => x !== v) : [...l, v], ages = Array.from({ length: 82 }, (_, i) => 18 + i);
  return <div className="grid gap-5">
    <div className="flex items-center gap-3 rounded-2xl bg-[#ffe88f] p-3"><Rond a={avatar} taille={56} /><div className="min-w-0 flex-1 leading-snug"><strong className="block">{profil.prenom}, environ {new Date().getFullYear() - profil.annee} ans</strong><span className="text-[15px]">{profil.metier || profil.aime.slice(0, 3).join(', ')}</span></div><button onClick={modifier} className="h-11 px-2 font-bold underline">Modifier</button></div>
    <p className="m-0"><span className="inline-block font-semibold first-letter:uppercase">{long(jour)}</span>, dès {heure(debut)} : {ls.map(l => nomDu(l, jour)).join(', puis ')}.</p>
    <Bloc titre="Tu cherches"><div className="grid gap-2">{(Object.keys(BUTS) as Criteres['buts']).map(k => <button key={k} aria-pressed={c.buts.includes(k)} onClick={() => { const b = bascule(c.buts, k); if (b.length) met({ buts: b }); }} className="rounded-2xl border-[3px] px-4 py-2.5 text-left leading-snug" style={{ borderColor: c.buts.includes(k) ? '#c4122f' : '#2a0a1026' }}><strong className="block text-[17px]">{BUTS[k].nom}</strong><span className="text-[15px]">{BUTS[k].dit}</span></button>)}</div></Bloc>
    <Bloc titre="Avec qui"><div className="flex flex-wrap gap-2">{Object.entries(AVEC).map(([k, n]) => <Puce key={k} oui={c.avec === k} clic={() => met({ avec: k as Criteres['avec'] })}>{n}</Puce>)}</div></Bloc>
    <Bloc titre="Quel âge"><div className="flex items-center gap-3">{([0, 1] as const).map(i => <label key={i} className="flex flex-1 items-center gap-2"><span>{i ? 'à' : 'De'}</span><select value={c.ages[i]} onChange={e => { const v = +e.target.value; met({ ages: i ? [Math.min(c.ages[0], v), v] : [v, Math.max(c.ages[1], v)] }); }} className={CHAMP}>{ages.map(a => <option key={a} value={a}>{a === 99 ? '99 et plus' : `${a} ans`}</option>)}</select></label>)}</div></Bloc>
    <Bloc titre="Combien de personnes peuvent te rejoindre"><div className="flex flex-wrap gap-2">{[1, 2, 3, 4, 5].map(n => <Puce key={n} oui={c.places === n} clic={() => met({ places: n })}>{n}</Puce>)}</div></Bloc>
    <Bloc titre="L'ambiance"><div className="flex flex-wrap gap-2">{AMBIANCES.map(n => <Puce key={n} oui={c.ambiances.includes(n)} clic={() => met({ ambiances: bascule(c.ambiances, n) })}>{n}</Puce>)}</div></Bloc>
    <div className="rounded-2xl bg-[#f4efe9] p-4"><p className="m-0 flex items-center gap-2 font-bold">Ouverture au public <Bientot /></p><p className="mb-0 mt-1.5 text-[15px]">Personne ne te voit pour l'instant. À l'ouverture, l'app te proposera trois soirées au plus, et l'heure et le lieu ne seront montrés que si vous acceptez tous les deux.</p></div>
    <button onClick={() => { garder(c); setOk(true); }} className="btn bg-[#c4122f] text-white">Garder mes critères</button>
    <p role="status" className="m-0 text-center font-semibold empty:hidden">{ok ? 'Critères gardés sur ton téléphone.' : ''}</p>
  </div>;
}

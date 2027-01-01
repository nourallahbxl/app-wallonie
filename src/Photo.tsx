import { useState } from 'react';
import donnees from './donnees/photos.json';
import { ICONES } from './icones';
import type { Lieu } from './lieux';
// Photos libres de Wikimedia Commons, gardées dans l'app. L'auteur et la licence doivent rester visibles : ne pas les retirer.
type Image = { auteur: string; licence: string; licenceUrl: string | null; page: string };
const IMAGES = donnees.images as Record<string, Image>, LIEUX = donnees.lieux as Record<string, { p: string; illu?: boolean }>, ADRESSES = donnees.adresses as Record<string, string>, PLATS = (donnees as any).cuisines as Record<string, string>;
const plat = (l: Lieu) => l.cuisines?.map(c => PLATS[c]).find(Boolean);
/** La photo du lieu, sinon celle de la salle où il se trouve, sinon un plat du même genre : un nouveau spectacle a donc déjà son image. */
export const photoDu = (l: Lieu) => { const x = LIEUX[l.id] ?? (ADRESSES[l.adresse] ? { p: ADRESSES[l.adresse] } : plat(l) ? { p: plat(l)!, illu: true } : null); return x && IMAGES[x.p] ? { src: `${import.meta.env.BASE_URL}photos/${x.p}.webp`, illu: 'illu' in x && !!x.illu, ...IMAGES[x.p] } : null; };
export function Vignette({ l, ouvrir }: { l: Lieu; ouvrir: () => void }) {
  const p = photoDu(l), [rate, setRate] = useState(false), I = ICONES[l.cat], fond = 'grid h-[104px] w-[104px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#ffe88f]';
  if (!p || rate) return <span aria-hidden className={fond}><I size={40} /></span>;
  return <button onClick={ouvrir} aria-label={`Agrandir la photo, ${l.nom}`} className={fond}><img src={p.src} alt="" width={104} height={104} onError={() => setRate(true)} className="h-full w-full object-cover" /></button>;
}
export function Grande({ l }: { l: Lieu }) {
  const p = photoDu(l); if (!p) return null;
  return <><img src={p.src} alt={p.illu ? "Photo d'illustration" : l.nom} className="block max-h-[52dvh] w-full rounded-2xl object-cover" />
    {p.illu && <p className="mb-0 mt-3 font-semibold">Photo d'illustration : ce n'est pas ce lieu précis.</p>}
    <p className="mb-0 mt-3 text-[15px]">Photo : {p.auteur}, <a href={p.page} target="_blank" rel="noopener" className="text-[#b00f29]">Wikimedia Commons</a>, {p.licenceUrl ? <a href={p.licenceUrl} target="_blank" rel="noopener" className="text-[#b00f29]">{p.licence}</a> : p.licence}. Image réduite.</p></>;
}

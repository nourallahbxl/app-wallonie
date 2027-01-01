import { ecart } from './dates';
import { CHOIX, COULEURS, CARACTERES, CHEVEUX, PEAUX, nomPropre, valider, type Avatar } from './avatar';
// Sortir à plusieurs : profil, critères, calcul des affinités et lien d'invitation. Rien ici ne parle à un serveur.
export const AIME = ['Bien manger', 'Concerts', 'Théâtre', 'Cinéma', 'Musées', 'Histoire', 'Jeux de société', 'Jeux vidéo', 'Sport', 'Musculation', 'Foot', 'Randonnée', 'Balades', 'Photo', 'Lecture', 'Danse', 'Karaoké', 'Voyages', 'Langues', 'Cuisine', 'Animaux', 'Tech', 'Brocante', 'Bières spéciales', 'Café'] as const;
export const AMBIANCES = ['Calme', 'Festif', 'Culturel', 'Gourmand', 'Sans alcool', 'Petit budget'] as const;
export const BUTS = { amitie: { nom: 'Amitié', dit: 'Rencontrer des gens à revoir' }, moment: { nom: 'Bon moment', dit: 'Juste ce soir, sans suite obligée' }, rencontre: { nom: 'Rencontre', dit: 'Ouvert à une histoire' } } as const;
export const GENRES = { femme: 'Femme', homme: 'Homme', autre: 'Autre' } as const;
export const AVEC = { tous: 'Tout le monde', femme: 'Des femmes', homme: 'Des hommes' } as const;
export type Profil = { v: 1; prenom: string; annee: number; genre: keyof typeof GENRES; metier: string; aime: string[]; bio: string };
export type Criteres = { v: 1; buts: (keyof typeof BUTS)[]; avec: keyof typeof AVEC; ages: [number, number]; places: number; ambiances: string[] };
export const CRITERES: Criteres = { v: 1, buts: ['amitie', 'moment'], avec: 'tous', ages: [18, 99], places: 2, ambiances: [] };
const ligne = (s: unknown, n: number) => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[\p{C}<>]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const parmi = (x: unknown, l: readonly string[], n: number) => Array.isArray(x) ? [...new Set(x.filter(v => l.includes(v)))].slice(0, n) as string[] : [];
/** Un profil n'existe que pour un adulte. */
export function validerProfil(x: any, an = new Date().getFullYear()): Profil | null {
  if (!x || x.v !== 1) return null; const prenom = nomPropre(x.prenom).trim();
  if (!prenom || !Number.isInteger(x.annee) || an - x.annee < 18 || an - x.annee > 100 || !Object.hasOwn(GENRES, x.genre)) return null;
  return { v: 1, prenom, annee: x.annee, genre: x.genre, metier: ligne(x.metier, 40), aime: parmi(x.aime, AIME, 8), bio: ligne(x.bio, 140) };
}
export function validerCriteres(x: any): Criteres | null {
  if (!x || x.v !== 1) return null; const buts = parmi(x.buts, Object.keys(BUTS), 3) as Criteres['buts'], n = (v: unknown, a: number, b: number, d: number) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.round(v as number))) : d;
  const a = n(x.ages?.[0], 18, 99, 18), b = n(x.ages?.[1], 18, 99, 99);
  return buts.length ? { v: 1, buts, avec: Object.hasOwn(AVEC, x.avec) ? x.avec : 'tous', ages: [Math.min(a, b), Math.max(a, b)], places: n(x.places, 1, 5, 2), ambiances: parmi(x.ambiances, AMBIANCES, 6) } : null;
}
export type Dispo = { profil: Profil; criteres: Criteres; jour: string; debut: number; ids: string[] };
/** Ce qui colle entre deux personnes. null si l'une des deux ne correspond pas aux critères de l'autre : il faut que ça marche dans les deux sens. */
export function affinite(a: Dispo, b: Dispo): { score: number; raisons: string[] } | null {
  const an = +a.jour.slice(0, 4), va = (x: Dispo, y: Dispo) => { const age = an - x.profil.annee; return age >= y.criteres.ages[0] && (y.criteres.ages[1] === 99 || age <= y.criteres.ages[1]) && (y.criteres.avec === 'tous' || y.criteres.avec === x.profil.genre); };
  const buts = a.criteres.buts.filter(x => b.criteres.buts.includes(x)); if (a.jour !== b.jour || !buts.length || !va(a, b) || !va(b, a)) return null;
  const com = (x: string[], y: string[]) => x.filter(v => y.includes(v)), lieux = com(a.ids, b.ids), amb = com(a.criteres.ambiances, b.criteres.ambiances), gouts = com(a.profil.aime, b.profil.aime), ecartH = Math.abs(a.debut - b.debut), raisons: string[] = [];
  if (lieux.length) raisons.push(lieux.length > 1 ? `${lieux.length} étapes en commun` : 'La même étape au programme');
  if (gouts.length) raisons.push(`Vous aimez tous les deux : ${gouts.slice(0, 3).join(', ').toLowerCase()}`);
  if (amb.length) raisons.push(`Même ambiance : ${amb.join(', ').toLowerCase()}`);
  if (ecartH <= 1) raisons.push('Dispo à la même heure');
  return { score: Math.min(3, lieux.length) * 3 + Math.min(5, gouts.length) + amb.length * 2 + (ecartH <= 1 ? 2 : 0) + buts.length, raisons };
}
/** Les trois meilleures soirées, pas une file à faire défiler. */
export const meilleures = (moi: Dispo, autres: Dispo[]) => autres.map(d => ({ d, r: affinite(moi, d) })).filter((x): x is { d: Dispo; r: NonNullable<ReturnType<typeof affinite>> } => !!x.r).sort((x, y) => y.r.score - x.r.score).slice(0, 3);

// Lien d'invitation : tout tient dans l'adresse, après le #. Rien n'est envoyé à un serveur.
const ORDRE = ['forme', 'coiffure', 'barbe', 'lunettes', 'chapeau', 'tenue'] as const, TEINTES = [['peau', PEAUX], ['cheveux', CHEVEUX], ['couleurChapeau', COULEURS], ['couleurTenue', COULEURS], ['fond', COULEURS]] as const;
const coder = (a: Avatar) => [...ORDRE.map(p => Object.keys(CHOIX[p]).indexOf(a[p])), ...TEINTES.map(([k, l]) => l.indexOf(a[k])), a.caractere ? Object.keys(CARACTERES).indexOf(a.caractere) : 9, +a.cils, +a.anneaux, +a.taches].map(n => Math.max(0, n)).join('');
const decoder = (nom: string, s: string): Avatar | null => { if (!/^\d{15}$/.test(s)) return null; const n = [...s].map(Number), x: any = { v: 1, nom }; ORDRE.forEach((p, i) => { x[p] = Object.keys(CHOIX[p])[n[i]]; }); TEINTES.forEach(([k, l], i) => { x[k] = l[n[6 + i]]; }); x.caractere = Object.keys(CARACTERES)[n[11]]; x.cils = !!n[12]; x.anneaux = !!n[13]; x.taches = !!n[14]; return valider(x); };
export type Invitation = { de: string; jour: string; debut: number; ids: string[]; avatar: Avatar | null };
const b64 = (s: string) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const ecrireLien = (base: string, i: Invitation) => `${base.split('#')[0]}#i=${b64(JSON.stringify([1, i.jour, i.debut, i.ids, i.de, i.avatar?.nom ?? '', i.avatar ? coder(i.avatar) : '']))}`;
export function lireLien(hash: string, existe: (id: string) => boolean, auj: string): Invitation | 'passee' | 'illisible' | null {
  const m = hash.match(/^#i=([\w-]{1,2000})$/); if (!m) return hash.startsWith('#i=') ? 'illisible' : null;
  try {
    const x = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
    if (!Array.isArray(x) || x[0] !== 1 || !/^\d{4}-\d\d-\d\d$/.test(x[1]) || Number.isNaN(Date.parse(x[1])) || !Array.isArray(x[3])) return 'illisible';
    if (x[1] < auj) return 'passee'; if (ecart(auj, x[1]) > 90) return 'illisible';
    const ids = [...new Set(x[3].filter((v: unknown) => typeof v === 'string' && existe(v)))].slice(0, 8) as string[]; if (!ids.length) return 'illisible';
    return { jour: x[1], debut: Number.isFinite(x[2]) && x[2] >= 0 && x[2] < 24 ? x[2] : 18, ids, de: nomPropre(x[4]).trim(), avatar: decoder(nomPropre(x[5]), String(x[6] ?? '')) };
  } catch { return 'illisible'; }
}
const lire = (k: string) => { try { return JSON.parse(localStorage.getItem(k)!); } catch { return null; } }, ecrire = (k: string, v: unknown) => { try { if (v) localStorage.setItem(k, JSON.stringify(v)); else localStorage.removeItem(k); } catch { /* non gardé */ } };
export const lireProfil = () => validerProfil(lire('djosef-profil-v1')), garderProfil = (p: Profil | null) => ecrire('djosef-profil-v1', p);
export const lireCriteres = () => validerCriteres(lire('djosef-criteres-v1')) ?? CRITERES, garderCriteres = (c: Criteres | null) => ecrire('djosef-criteres-v1', c);

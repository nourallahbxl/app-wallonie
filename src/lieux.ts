import { ecart, nb, plus } from './dates';
import fiches from './donnees/fiches.json';
import restos from './donnees/restos.json';
export type Humeur = 'neutre' | 'content' | 'moqueur' | 'surpris' | 'raleur' | 'touche';
export type Cat = 'balade' | 'resto' | 'bar' | 'cinema' | 'theatre' | 'concert' | 'expo' | 'jeux' | 'famille';
export type Seance = { jour: string; h: string | null; titre?: string; prix?: string; lien?: string };
export type Lieu = {
  id: string; nom: string; ou: string; adresse: string; cat: Cat; lng: number; lat: number; x: number; y: number; approx?: boolean;
  de?: string; a?: string;                       // période. « a » renseigné = éphémère
  seances?: Seance[];                            // dates précises
  semaine?: Record<string, number[][]>;          // ouverture par jour, 0 = dimanche. 25 = 1 h du matin. Liste vide = ouvert, heure inconnue
  hebdo?: Record<string, string>; finSaison?: string; // spectacle chaque semaine, à heure fixe
  gratuit1?: boolean; gratuitNote?: string; premierDim?: number[]; pasDernierWE?: boolean;
  horaire: string; prix: string; montant?: number; duree: number;
  lien?: string; billets?: boolean; humeur: Humeur; phrase: string; source: string; verifie: string;
  cuisines?: string[]; tel?: string; osm?: boolean; // osm : resto importé d'OpenStreetMap, pas vérifié à la main
};
// Les données vivent dans donnees/fiches.json : c'est le seul fichier que la collecte modifie.
// Les restos viennent d'OpenStreetMap par scripts/restos.mjs. La carte ne les montre que dans le filtre Restos.
export const CHOISIS = fiches as unknown as Lieu[];
export const LIEUX = [...CHOISIS, ...restos as unknown as Lieu[]];
export const FILMS = ['Avengers: Doomsday', 'Dune: Troisième partie', 'Hunger Games: Lever de soleil sur la moisson', 'Jumanji: Bienvenue dans notre monde', 'Astérix : Le Royaume de Nubie', 'Avis de tempête', 'Le Faux Soir', "Changer l'eau des fleurs"];
export const CATS: { id: Cat | 'ephemere'; nom: string; court?: string }[] = [
  { id: 'ephemere', nom: 'Bientôt fini' }, { id: 'resto', nom: 'Sorties resto', court: 'Restos' }, { id: 'bar', nom: 'Bars et danse', court: 'Bars' }, { id: 'theatre', nom: 'Théâtre' }, { id: 'concert', nom: 'Concerts et spectacles', court: 'Concerts' },
  { id: 'cinema', nom: 'Cinéma' }, { id: 'balade', nom: 'Balades et marchés', court: 'Balades' }, { id: 'expo', nom: 'Musées et expos', court: 'Musées' }, { id: 'jeux', nom: 'Puzzle et jeux', court: 'Jeux' }, { id: 'famille', nom: 'En famille', court: 'Famille' },
];
const sem = (j: string) => new Date(j + 'T12:00').getDay();
export const premierDimanche = (j: string) => sem(j) === 0 && +j.slice(8) <= 7;
/** Jours fériés belges, fêtes mobiles comprises : ce jour-là, aucun horaire habituel n'est sûr. */
export const ferie = (j: string) => {
  const a = +j.slice(0, 4), g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), k = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - k, m = 3 + Math.floor((l + 40) / 44), p = `${a}-0${m}-${String(l + 28 - 31 * Math.floor(m / 4)).padStart(2, '0')}`;
  return ['01-01', '05-01', '07-21', '08-15', '11-01', '11-11', '12-25'].includes(j.slice(5)) || [0, 1, 39, 49, 50].some(n => plus(p, n) === j);
};
const dernierWE = (j: string) => { const d = sem(j), sam = d === 6 ? j : d === 0 ? plus(j, -1) : null; return !!sam && plus(sam, 7).slice(5, 7) !== sam.slice(5, 7); };
export const seancesDu = (l: Lieu, j: string): Seance[] => l.seances?.filter(s => s.jour === j) ?? (l.hebdo?.[sem(j)] ? [{ jour: j, h: l.hebdo[sem(j)] }] : []);
export const ouvertures = (l: Lieu, j: string) => l.premierDim && premierDimanche(j) ? [l.premierDim] : l.semaine?.[sem(j)];
export const dispo = (l: Lieu, j: string) => {
  if ((l.de && j < l.de) || (l.a && j > l.a) || (l.finSaison && j > l.finSaison)) return false;
  if (l.seances || l.hebdo) return seancesDu(l, j).length > 0;
  return !l.semaine || (!!ouvertures(l, j) && !(l.pasDernierWE && dernierWE(j)));
};
export const prochain = (l: Lieu, j: string): string | null => { for (let i = 0; i < 60; i++) if (dispo(l, plus(j, i))) return plus(j, i); return null; };
export const nomDu = (l: Lieu, j: string) => seancesDu(l, j)[0]?.titre ?? l.nom;
const dit = (h: number) => { const x = h % 24, m = Math.round(x % 1 * 60); return x === 0 ? 'minuit' : `${Math.floor(x)} h${m ? ' ' + String(m).padStart(2, '0') : ''}`; };
export const quand = (l: Lieu, j: string) => {
  const hs = seancesDu(l, j).map(x => x.h).filter(Boolean) as string[]; if (hs.length) return hs.map(x => dit(nb(x))).join(', ');
  const o = ouvertures(l, j)?.filter(x => x.length), t = o?.length ? o.map(([a, b]) => `De ${dit(a)} à ${dit(b)}`).join(', ') : '';
  const s = [t, l.horaire].filter(Boolean).join('. ') || 'Heure sur le site';
  return ferie(j) && l.semaine && !l.a ? `Jour férié, à vérifier. D'habitude : ${s[0].toLowerCase()}${s.slice(1)}` : s;
};
export const gratuit = (l: Lieu, j: string) => l.montant === 0 || (!!l.gratuit1 && premierDimanche(j));
export const prixDu = (l: Lieu, j: string) => l.gratuit1 && premierDimanche(j) ? l.gratuitNote ?? 'Gratuit ce jour-là, premier dimanche du mois' : seancesDu(l, j)[0]?.prix ?? l.prix;
/** Badge des éphémères : il dépend de la vraie date, et disparaît avec l'événement. */
export const badge = (l: Lieu, auj: string) => { if (!l.a) return null; const r = ecart(auj, l.a), d = l.de ? ecart(auj, l.de) : 0; if (r < 0 || r > 16 || d > 0) return null; if (l.seances && l.seances.length > 1 && !l.de) return null; return r === 0 ? 'Dernier jour' : r === 1 ? 'Finit demain' : `Plus que ${r} jours`; };
export type Etape = { l: Lieu; h: number; souci: string | null; flou: boolean };
/** Enchaîne les étapes du jour : on attend l'ouverture ou la séance suivante, et on signale ce qui ne colle pas. */
export const derouler = (ls: Lieu[], j: string, debut: number) => {
  let t = debut; const etapes: Etape[] = ls.map(l => {
    if (!dispo(l, j)) return { l, h: t, souci: 'Pas ce jour-là', flou: false };
    const hs = seancesDu(l, j).map(s => s.h).filter(Boolean).map(h => nb(h!)), o = ouvertures(l, j)?.filter(x => x.length); let h = t, souci: string | null = null, flou = false;
    if (hs.length) { const s = hs.find(x => x >= t - 0.01); if (s === undefined) souci = `À ${dit(hs.at(-1)!)}, pars plus tôt`; else h = s; }
    else if (o?.length) { const c = o.find(([, b]) => b > t); if (!c) souci = `Ferme à ${dit(o.at(-1)![1])}`; else h = Math.max(t, c[0]); flou = ferie(j) && !l.a; }
    else flou = !l.horaire.startsWith('Quand tu veux');
    if (!souci) t = h + l.duree; return { l, h, souci, flou };
  });
  return { etapes, fin: t };
};
/** Où en est un événement, maintenant ? Les restos et musées ouverts toute l'année ne comptent pas. « h » en heures, 20.5 = 20 h 30.
    La fin d'une séance est estimée avec la durée de la fiche. Après minuit, la soirée de la veille compte encore. */
export const direct = (l: Lieu, j: string, h: number): { etat: 'direct' } | { etat: 'bientot'; minutes: number } | null => {
  let bientot: number | null = null;
  for (const [jour, t] of [[j, h], [plus(j, -1), h + 24]] as const) {
    if (!dispo(l, jour)) continue;
    if (l.seances || l.hebdo) for (const s of seancesDu(l, jour)) { if (!s.h) continue; const d = nb(s.h), m = Math.round((d - t) * 60); if (m <= 0 && t < d + l.duree) return { etat: 'direct' }; if (m > 0 && m <= 60) bientot = Math.min(bientot ?? 60, m); }
    else if (l.a && ouvertures(l, jour)?.some(([a, b]) => t >= a && t < b)) return { etat: 'direct' };
  }
  return bientot === null ? null : { etat: 'bientot', minutes: bientot };
};
/** Ouvert à cette heure ? null si on ne connaît pas l'horaire. */
export const ouvert = (l: Lieu, j: string, h: number): boolean | null => l.horaire === 'Jour et nuit' ? true : !l.semaine ? null : ([[j, h], [plus(j, -1), h + 24]] as const).some(([x, t]) => dispo(l, x) && !!ouvertures(l, x)?.some(([a, b]) => t >= a && t < b));

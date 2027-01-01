// Le compagnon de chacun : un petit objet de choix, le même sur le téléphone et, plus tard, sur le serveur.
export const PEAUX = ['#fbd9c0', '#f3bc9b', '#dca077', '#b87a50', '#8d5636', '#623a26'];
export const CHEVEUX = ['#2a0a10', '#6b3a1e', '#a8622c', '#e8b64c', '#c8401f', '#b9b4ae', '#ffffff', '#d4508c'];
export const COULEURS = ['#c4122f', '#ffd21f', '#1f4e68', '#3f8f5b', '#e8743b', '#7b4a9e', '#f2a7b8', '#2a0a10', '#ffffff'];
export const CHOIX = {
  forme: { rond: 'Rond', ovale: 'Ovale', carre: 'Carré' },
  coiffure: { chauve: 'Chauve', court: 'Court', brosse: 'En brosse', boucles: 'Bouclé', afro: 'Afro', carre: 'Carré à frange', long: 'Long', chignon: 'Chignon', tresses: 'Tresses' },
  barbe: { aucune: 'Aucune', fine: 'Moustache fine', moustache: 'Grosse moustache', bouc: 'Bouc', courte: 'Barbe de trois jours', pleine: 'Grosse barbe' },
  lunettes: { aucune: 'Aucune', rondes: 'Rondes', carrees: 'Carrées', soleil: 'De soleil' },
  chapeau: { aucun: 'Aucun', casquette: 'Casquette plate', visiere: 'Casquette à visière', bonnet: 'Bonnet', beret: 'Béret', feutre: 'Chapeau', voile: 'Voile' },
  tenue: { pull: 'Pull', foulard: 'Foulard', mariniere: 'Marinière', chemise: 'Chemise', veste: 'Veste', col: 'Col en V' },
} as const;
export type Partie = keyof typeof CHOIX;
export const CARACTERES = {
  raleur: { nom: 'Râleur', dit: "Il râle, mais il vient. Et il trouve d'abord ce qui est gratuit.", intros: ["Bon, si tu insistes.", "On va encore dire que je choisis mal.", "J'ai pas que ça à faire, mais bon."], cats: [] as string[] },
  fetard: { nom: 'Fêtard', dit: 'Il propose les bars et les concerts en premier.', intros: ['Allez, on bouge !', "Dormir, on verra plus tard.", 'Mets tes chaussures, on sort.'], cats: ['bar', 'concert'] },
  romantique: { nom: 'Romantique', dit: 'Il propose les balades, le théâtre et les musées en premier.', intros: ["À deux, c'est encore mieux.", 'Prends ton temps, regarde autour de toi.', "J'ai pensé à un truc doux."], cats: ['theatre', 'balade', 'expo'] },
  gourmand: { nom: 'Gourmand', dit: 'Il propose les restos en premier. Et en deuxième aussi.', intros: ["J'ai déjà faim.", 'On réfléchit mieux le ventre plein.', "D'abord on mange, après on voit."], cats: ['resto'] },
};
export type Caractere = keyof typeof CARACTERES;
export type Avatar = { [P in Partie]: keyof (typeof CHOIX)[P] } & { v: 1; nom: string; caractere: Caractere | null; peau: string; cheveux: string; couleurChapeau: string; couleurTenue: string; fond: string; cils: boolean; anneaux: boolean; taches: boolean };
export const DJOSEF: Avatar = { v: 1, nom: 'Djôsèf', caractere: null, forme: 'ovale', peau: PEAUX[1], coiffure: 'chauve', cheveux: '#ffffff', barbe: 'moustache', lunettes: 'aucune', chapeau: 'casquette', couleurChapeau: '#2a0a10', tenue: 'foulard', couleurTenue: '#1f4e68', fond: '#c4122f', cils: false, anneaux: false, taches: false };
export const DEPART: Avatar = { ...DJOSEF, nom: '', caractere: 'fetard', forme: 'rond', coiffure: 'court', cheveux: '#6b3a1e', barbe: 'aucune', chapeau: 'aucun', tenue: 'pull', couleurTenue: '#3f8f5b', fond: '#ffd21f' };
/** Lettres, chiffres, espaces, traits d'union et apostrophes ; 16 signes au plus. */
export const nomPropre = (s: unknown) => (typeof s === 'string' ? s : '').normalize('NFC').replace(/[^\p{L}\p{N} '’-]/gu, '').replace(/\s+/g, ' ').trimStart().slice(0, 16);
const cles = <T extends object>(o: T) => Object.keys(o) as (keyof T)[];
/** Tout ce qui vient d'une mémoire ou d'un serveur passe ici : une valeur inconnue reprend celle de départ. */
export function valider(x: any): Avatar | null {
  if (!x || typeof x !== 'object' || x.v !== 1) return null; const nom = nomPropre(x.nom).trim(); if (!nom) return null;
  const r: any = { v: 1, nom, caractere: Object.hasOwn(CARACTERES, x.caractere) ? x.caractere : DEPART.caractere };
  for (const p of cles(CHOIX)) r[p] = Object.hasOwn(CHOIX[p], x[p]) ? x[p] : DEPART[p];
  for (const [k, l] of [['peau', PEAUX], ['cheveux', CHEVEUX], ['couleurChapeau', COULEURS], ['couleurTenue', COULEURS], ['fond', COULEURS]] as const) r[k] = l.includes(x[k]) ? x[k] : DEPART[k];
  for (const k of ['cils', 'anneaux', 'taches']) r[k] = x[k] === true;
  return r;
}
export function auHasard(a: Avatar, de: () => number = Math.random): Avatar {
  const un = <T,>(l: readonly T[]) => l[Math.floor(de() * l.length)], n: any = { ...a };
  for (const p of cles(CHOIX)) n[p] = un(cles(CHOIX[p]));
  if (de() < .5) n.chapeau = 'aucun'; if (de() < .5) n.barbe = 'aucune'; if (de() < .5) n.lunettes = 'aucune';
  n.peau = un(PEAUX); n.cheveux = un(CHEVEUX); n.couleurTenue = un(COULEURS); n.fond = un(COULEURS.filter(c => c !== n.couleurTenue)); n.couleurChapeau = un(COULEURS.filter(c => c !== n.fond)); n.cils = de() < .4; n.anneaux = de() < .3; n.taches = de() < .2;
  return n;
}
const CLE = 'djosef-avatar-v1';
export const lireAvatar = () => { try { return valider(JSON.parse(localStorage.getItem(CLE)!)); } catch { return null; } };
export const garderAvatar = (a: Avatar | null) => { try { if (a) localStorage.setItem(CLE, JSON.stringify(a)); else localStorage.removeItem(CLE); return true; } catch { return false; } };
/** La phrase d'une sortie, dite avec son caractère. */
export const aSaFacon = (a: Avatar, phrase: string, n: number) => a.caractere ? `${CARACTERES[a.caractere].intros[n % 3]} ${phrase}` : phrase;
/** Ses goûts d'abord, le reste ensuite, sans changer l'ordre à l'intérieur. */
export const parGout = <T extends { cat: string }>(a: Avatar, ls: T[], estGratuit: (l: T) => boolean) => {
  if (!a.caractere) return ls; const c = CARACTERES[a.caractere].cats, aime = (l: T) => a.caractere === 'raleur' ? estGratuit(l) : c.includes(l.cat);
  return [...ls.filter(aime), ...ls.filter(l => !aime(l))];
};

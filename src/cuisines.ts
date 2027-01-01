import type { Lieu } from './lieux';
// Les sous-catégories des restos. Un resto peut en avoir plusieurs : thaï et asiatique, par exemple.
export const CUISINES: { id: string; nom: string }[] = [
  { id: 'halal', nom: 'Halal' }, { id: 'belge', nom: 'Belge' }, { id: 'kebab', nom: 'Kebab et pita' }, { id: 'italien', nom: 'Italien' }, { id: 'burger', nom: 'Burger et poulet' }, { id: 'frites', nom: 'Friterie' }, { id: 'asiatique', nom: 'Asiatique' }, { id: 'thai', nom: 'Thaï' }, { id: 'chinois', nom: 'Chinois' }, { id: 'japonais', nom: 'Japonais' }, { id: 'vietnamien', nom: 'Vietnamien' }, { id: 'indien', nom: 'Indien' }, { id: 'libanais', nom: 'Libanais et syrien' }, { id: 'marocain', nom: 'Marocain' }, { id: 'grec', nom: 'Grec' }, { id: 'espagnol', nom: 'Espagnol' }, { id: 'mexicain', nom: 'Mexicain et latino' }, { id: 'africain', nom: 'Africain' }, { id: 'francais', nom: 'Français' }, { id: 'sandwich', nom: 'Sandwich et salade' }, { id: 'sucre', nom: 'Brunch et sucré' }, { id: 'vege', nom: 'Options végé' }, { id: 'autre', nom: 'À découvrir' },
];
export const nomCuisine = (id: string) => CUISINES.find(c => c.id === id)?.nom ?? id;
export const estResto = (l: Lieu) => l.cat === 'resto' || !!l.cuisines;
export const deCuisine = (l: Lieu, c: string | null) => estResto(l) && (!c ? l.cat === 'resto' : !!l.cuisines?.includes(c));
export const compter = (ls: Lieu[]) => CUISINES.map(c => ({ ...c, n: ls.filter(l => deCuisine(l, c.id)).length })).filter(c => c.n);

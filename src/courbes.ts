import BezierEasing from 'bezier-easing';
import type { Transition } from 'motion/react';
// Toutes les courbes de l'app sont ici. Règle : on entre avec un ressort, on sort plus vite et sans rebond.
export const camera = BezierEasing(0.65, 0, 0.12, 1);   // vol de la carte : départ doux, longue pose
export const trajet = BezierEasing(0.45, 0, 0.55, 1);   // point qui parcourt la soirée : régulier, symétrique
export const saut = BezierEasing(0.3, 1.55, 0.5, 1);    // Djôsèf : dépasse d'environ 10 %, puis se pose
/** Durée du vol selon la distance : un lieu voisin n'attend pas comme un lieu à l'autre bout de la ville. */
export const dureeVol = (px: number) => Math.min(1.15, 0.45 + px / 1100);

export const vif: Transition = { type: 'spring', visualDuration: 0.22, bounce: 0.15 };      // boutons, filtres
export const pose: Transition = { type: 'spring', visualDuration: 0.34, bounce: 0.12 };     // bulle, volet, feuilles
export const rebond: Transition = { type: 'spring', visualDuration: 0.32, bounce: 0.38 };   // repères sur la carte
export const sortie: Transition = { duration: 0.18, ease: [0.4, 0, 1, 1] };                 // tout ce qui part

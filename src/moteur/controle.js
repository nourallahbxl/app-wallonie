// Lit la réponse brute du LLM et empêche le wallon inventé d'arriver à l'écran.
import { mots } from './lexique.js';
import { HUMEURS } from './modes.js';

const MARQUE = /\[\[([^[\]|]+)\|([^[\]|]+)\]\]/g;
const maj = (modele, s) => /^\p{Lu}/u.test(modele) ? s[0].toUpperCase() + s.slice(1) : s[0].toLowerCase() + s.slice(1);

export function controler(brut, { lexique, mode }) {
  let humeur = 'neutre';
  const memos = [], rejets = [];
  const texte = brut.replace(/^[ \t]*@@(\w+)[ \t]*:[ \t]*(.*)$/gm, (_, cle, v) => {
    v = v.trim();
    if (cle === 'humeur' && HUMEURS.includes(v)) humeur = v;
    if (cle === 'memo' && v && !/^(aucun|rien|néant|-)/i.test(v)) memos.push(v.slice(0, 160));
    return '';
  }).trim();

  const segments = [];
  const ajouter = t => {
    if (!t) return;
    const d = segments.at(-1);
    if (d?.type === 'texte') d.texte += t; else segments.push({ type: 'texte', texte: t });
  };
  const vocab = mode.controle === 'souple' ? lexique.vocabulaire() : null;
  let i = 0;
  for (const m of texte.matchAll(MARQUE)) {
    ajouter(texte.slice(i, m.index));
    i = m.index + m[0].length;
    const forme = m[1].trim(), fr = m[2].trim();
    const e = lexique.trouver(forme, mode.types);
    if (e) {
      const fin = forme.match(/\s*[.!?…]+$/)?.[0] ?? '';
      segments.push({ type: 'expression', forme: maj(forme, e.forme) + fin, fr, id: e.id });
    } else if (vocab) {
      const ms = mots(forme), inconnus = ms.filter(x => !vocab.has(x));
      segments.push({ type: 'phrase', forme, fr, inconnus, confiance: ms.length ? 1 - inconnus.length / ms.length : 0 });
    } else {                       // inventé ou hors lexique : on affiche le français
      rejets.push(forme);
      ajouter(fr);
    }
  }
  ajouter(texte.slice(i).replace(/\[\[|\]\]/g, ''));
  // « å » n'existe pas en français : hors marquage, c'est du wallon non contrôlé.
  const fuites = segments.filter(s => s.type === 'texte')
    .flatMap(s => s.texte.match(/[\p{L}'-]*å[\p{L}'-]*/giu) ?? []);
  return { segments, humeur, memos, rejets, fuites };
}
export const enMarque = segs => segs.map(s => s.type === 'texte' ? s.texte : `[[${s.forme}|${s.fr}]]`).join('');

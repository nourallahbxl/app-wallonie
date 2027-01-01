// Lexique : recherche, sélection pour le prompt, verdicts des locuteurs.
export const plier = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[’`]/g, "'").replace(/œ/g, 'oe').replace(/[^a-z0-9']+/g, ' ').trim();
export const mots = s => plier(s).split(/[\s']+/).filter(Boolean);

const VIDES = new Set('le la les un une des de du a au aux et ou je tu il elle on nous vous ils ce ca est ai as que qui ne pas en y mon ma mes ton ta tes se sa son l d j c n s t m plus tres pour dans sur avec'.split(' '));
const proche = (a, b) => a === b || (a.length > 4 && b.length > 4 && a.slice(0, 5) === b.slice(0, 5));

export class Lexique {
  /** strict : n'utiliser que les entrées validées par un locuteur */
  constructor(entrees, { strict = false } = {}) {
    this.entrees = entrees.map(e => ({ ...e }));
    this.strict = strict;
  }
  /** verdicts : { [id]: 'valide' | 'rejete' } */
  appliquer(verdicts = {}) {
    for (const e of this.entrees) if (verdicts[e.id]) e.statut = verdicts[e.id];
  }
  actives(types) {
    return this.entrees.filter(e => types.includes(e.type) && e.statut !== 'rejete' &&
      (!this.strict || e.statut === 'valide'));
  }
  trouver(forme, types) {
    const cle = plier(forme);
    return this.actives(types).find(e => plier(e.forme) === cle) || null;
  }
  /** Entrées les plus utiles pour ce message, en écartant celles qui viennent de servir. */
  selectionner(message, types, { max = 40, recentes = [] } = {}) {
    const q = mots(message).filter(m => !VIDES.has(m));
    return this.actives(types).map((e, i) => {
      const cibles = [...e.tags.flatMap(mots), ...mots(e.fr)].filter(m => !VIDES.has(m));
      const score = q.filter(m => cibles.some(c => proche(m, c))).length * 10
        + (e.statut === 'valide' ? 2 : 0) - (recentes.includes(e.id) ? 15 : 0);
      return { e, score, i };
    }).sort((a, b) => b.score - a.score || a.i - b.i).slice(0, max).map(x => x.e);
  }
  vocabulaire() { return new Set(this.actives(['wallon']).flatMap(e => mots(e.forme))); }
}

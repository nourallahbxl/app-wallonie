// Point d'entrée. Ne connaît ni le LLM, ni le stockage, ni l'écran :
//   appeler({ systeme, messages }) -> Promise<string>
//   stockage = { lire(), ecrire(etat) }
import { MODES } from './modes.js';
import { construirePrompt } from './prompt.js';
import { controler, enMarque } from './controle.js';

const DETRESSE = /suicid|me tuer|en finir avec (la|ma) vie|envie d'en finir|envie de mourir|(veux|voudrais) mourir|plus envie de vivre|me faire du mal|automutil|me scarif/i;
const vide = () => ({ mode: 'liegeois', historique: [], souvenirs: [], verdicts: {}, corrections: [], recentes: [], vigilance: 0 });

export function creerMoteur({ lexique, persona, appeler, stockage, tours = 12 }) {
  const etat = { ...vide(), ...(stockage?.lire() ?? {}) };
  if (!MODES[etat.mode]) etat.mode = 'liegeois';
  lexique.appliquer(etat.verdicts);
  const sauver = () => stockage?.ecrire(etat);

  return {
    etat,
    changerMode(m) {
      if (!MODES[m]) throw new Error('Mode inconnu : ' + m);
      etat.mode = m; sauver();
    },
    async repondre(message) {
      const mode = MODES[etat.mode];
      // La vigilance dure plusieurs tours : on ne revient pas aux blagues au message suivant.
      const vigilance = DETRESSE.test(message.replace(/’/g, "'")) ? 6 : Math.max(0, etat.vigilance - 1);
      const serieux = vigilance > 0;
      const entrees = serieux ? [] : lexique.selectionner(message, mode.types, { recentes: etat.recentes });
      const recentes = lexique.entrees.filter(e => etat.recentes.includes(e.id)).map(e => e.forme);
      const systeme = construirePrompt({ persona, mode, entrees, recentes, souvenirs: etat.souvenirs, serieux });
      const messages = [...etat.historique.slice(-tours * 2).map(h => ({ role: h.role, content: h.contenu })),
        { role: 'user', content: message }];
      const brut = await appeler({ systeme, messages });   // en cas d'erreur, l'état reste intact
      const r = controler(brut, { lexique, mode });
      if (!r.segments.length) throw new Error('Réponse vide');
      etat.vigilance = vigilance;
      if (serieux) { r.humeur = 'touche'; r.memos = []; }
      for (const m of r.memos) if (!etat.souvenirs.includes(m)) etat.souvenirs.push(m);
      etat.souvenirs = etat.souvenirs.slice(-20);
      etat.recentes = [...etat.recentes, ...r.segments.filter(s => s.id).map(s => s.id)].slice(-6);
      etat.historique.push({ role: 'user', contenu: message },
        { role: 'assistant', contenu: enMarque(r.segments), segments: r.segments, humeur: r.humeur, rejets: r.rejets, fuites: r.fuites });
      etat.historique = etat.historique.slice(-100);
      sauver();
      return { ...r, serieux };
    },
    /** Verdict d'un locuteur sur une entrée du lexique (id) ou sur une phrase générée. */
    juger({ id, forme, fr, juste }) {
      if (id) { etat.verdicts[id] = juste ? 'valide' : 'rejete'; lexique.appliquer(etat.verdicts); }
      etat.corrections.push({ id: id ?? null, forme, fr, juste, date: new Date().toISOString() });
      sauver();
    },
    oublier() { Object.assign(etat, { historique: [], souvenirs: [], recentes: [], vigilance: 0 }); sauver(); },
  };
}

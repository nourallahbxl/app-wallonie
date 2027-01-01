import { Lexique } from './moteur/lexique.js';
import { creerMoteur } from './moteur/moteur.js';
import lexique from './moteur/lexique.json';
import persona from './moteur/persona.json';
import { badge, CHOISIS, dispo, FILMS, LIEUX, nomDu, prixDu, prochain, quand } from './lieux';
import { heure, long } from './dates';
import { CARACTERES, type Avatar } from './avatar';
// Branche le moteur V0 : même personnage, même lexique, plus la carte.
let sample: any = null, lieu: string | null = null, jour = '', auj = '', av: Avatar | null = null;
const CLE = 'djosef-memoire-v1';
export const pret = (async () => { sample = await (window as any).claude?.use('sample') ?? null; return !!sample; })();
const moteur = creerMoteur({
  lexique: new Lexique(lexique as any), persona,
  stockage: { lire: () => { try { return JSON.parse(localStorage.getItem(CLE)!); } catch { return null; } }, ecrire: (e: any) => { try { localStorage.setItem(CLE, JSON.stringify(e)); } catch { /* sans mémoire */ } } },
  appeler: async ({ systeme, messages }: any) => {
    const d = new Date(), ligne = (l: typeof LIEUX[number], j: string) => `- ${l.id} : ${nomDu(l, j)}, ${l.ou}, ${quand(l, j)}, ${prixDu(l, j)}${badge(l, auj) ? ', ' + badge(l, auj) : ''}`;
    const qui = av?.caractere ? `\n\nTON IDENTITÉ\nTu ne t'appelles pas Djôsèf mais « ${av.nom} ». Ton caractère : ${CARACTERES[av.caractere].nom.toLowerCase()}. ${CARACTERES[av.caractere].dit}` : '';
    const ctx = qui + `\n\nAGENDA\nNous sommes ${long(auj)}, il est ${heure(d.getHours() + d.getMinutes() / 60)}. La personne regarde ${long(jour)}. Voici les SEULES sorties que tu connais ; n'en invente aucune, n'invente ni prix ni horaire, et dis-le franchement si rien ne convient.\nCe jour-là :\n${CHOISIS.filter(l => dispo(l, jour)).map(l => ligne(l, jour)).join('\n')}\nPlus tard :\n${CHOISIS.filter(l => !dispo(l, jour) && prochain(l, jour)).map(l => ligne(l, prochain(l, jour)!) + ', ' + long(prochain(l, jour)!)).join('\n')}\nFilms à l'affiche au Kinepolis (horaires inconnus) : ${FILMS.join(' ; ')}.\nRéponds en 2 phrases courtes. Si tu recommandes une sortie, ajoute une ligne « @@lieu: identifiant ».`;
    const r = await sample([{ role: 'user', content: systeme + ctx }, { role: 'assistant', content: 'Compris.' }, ...messages], { cache: false });
    if (r.truncated) throw new Error('coupé');
    lieu = r.text.match(/^\s*@@lieu\s*:\s*([\w-]+)/m)?.[1] ?? null;
    return r.text;
  },
});
export async function demander(texte: string, j: string, a: string, avatar: Avatar) {
  if (!await pret) throw Object.assign(new Error('absent'), { code: 'absent' });
  jour = j; auj = a; av = avatar; lieu = null;
  const r = await moteur.repondre(texte);
  return { texte: r.segments.map((s: any) => s.type === 'texte' ? s.texte : s.forme).join(''), humeur: r.humeur, serieux: r.serieux, lieu: r.serieux ? null : LIEUX.find(l => l.id === lieu)?.id ?? null };
}

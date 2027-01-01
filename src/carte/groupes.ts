import type { Point } from './Repere';
export type Groupe = { tete: Point; membres: Point[] };
/** Réunit les repères trop proches à l'écran. Le lieu choisi, les étapes et les urgences restent visibles ; ce qui se passe maintenant ne se mélange pas au reste. */
export function grouper(points: Point[], pos: (p: Point) => { x: number; y: number }, actif: string | null, rayon = 46): Groupe[] {
  const seul = (p: Point) => p.id === actif || p.rang > 0 || p.presse, gs: (Groupe & { x: number; y: number })[] = [];
  for (const p of [...points].sort((a, b) => +seul(b) - +seul(a))) {
    const { x, y } = pos(p), g = seul(p) ? undefined : gs.find(g => !seul(g.tete) && !g.tete.bat === !p.bat && Math.hypot(g.x - x, g.y - y) < rayon);
    if (g) g.membres.push(p); else gs.push({ tete: p, membres: [p], x, y });
  }
  return gs;
}

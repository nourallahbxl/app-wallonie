import { useId } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { Humeur } from './lieux';
import { DJOSEF, type Avatar } from './avatar';
import { saut } from './courbes';
// Dessins provisoires, une couche par pièce, tous sur la même grille de 240. La vraie caricature remplacera les pièces ici.
const T: Record<Humeur, [string, string, number]> = {
  neutre: ['M88 104Q98 104 108 104M132 104Q142 104 152 104', 'M108 174Q120 174 132 174Q120 174 108 174', 6.5],
  content: ['M88 103Q98 97 108 103M132 103Q142 97 152 103', 'M102 170Q120 194 138 170Q120 172 102 170', 6],
  moqueur: ['M88 107Q98 106 108 106M132 101Q142 94 152 99', 'M106 176Q126 180 138 168Q126 180 106 176', 5],
  surpris: ['M88 101Q98 94 108 101M132 101Q142 94 152 101', 'M112 178Q120 190 128 178Q120 164 112 178', 8.5],
  raleur: ['M88 101Q98 105 108 109M132 109Q142 105 152 101', 'M106 180Q120 168 134 180Q120 168 106 180', 5],
  touche: ['M88 106Q98 103 108 100M132 100Q142 103 152 106', 'M110 173Q120 180 130 173Q120 180 110 173', 6.5],
};
const BRUN = '#2a0a10', BUSTE = 'M26 240C30 198 74 184 120 184C166 184 210 198 214 240Z';
const fonce = (c: string, k = .8) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** Ombre de peau : plus chaude que grise. */
const rougi = (c: string, k: number) => '#' + [1, 3, 5].map((i, n) => Math.round(parseInt(c.slice(i, i + 2), 16) * (1 - k * [.45, 1.15, 1.3][n])).toString(16).padStart(2, '0')).join('');
const clair = (c: string) => (parseInt(c.slice(1, 3), 16) * 3 + parseInt(c.slice(3, 5), 16) * 6 + parseInt(c.slice(5, 7), 16)) / 10 > 150;
const BARBE = 'M60 134C62 194 92 212 120 212C148 212 178 194 180 134C174 152 156 162 138 157C126 153 114 153 102 157C84 162 66 152 60 134Z';
const ronds = (l: number[][], c: string) => l.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} fill={c} />);
function Derriere({ a, chapeau }: { a: Avatar; chapeau: boolean }) {
  const c = a.cheveux;
  switch (a.coiffure) {
    case 'long': return <path d="M48 120C42 58 76 32 120 32C164 32 198 58 192 120C192 156 204 176 202 206C186 216 168 210 160 198H80C72 210 54 216 38 206C36 176 48 156 48 120Z" fill={fonce(c, .86)} />;
    case 'carre': return <path d="M48 126C42 58 76 34 120 34C164 34 198 58 192 126L194 174C180 184 168 180 162 170H78C72 180 60 184 46 174Z" fill={fonce(c, .86)} />;
    case 'afro': return <ellipse cx="120" cy="92" rx="86" ry="74" fill={fonce(c, .9)} />;
    case 'boucles': return <>{ronds([[58, 108, 18], [182, 108, 18], [54, 82, 20], [186, 82, 20], [70, 56, 22], [170, 56, 22]], fonce(c, .86))}</>;
    case 'chignon': return chapeau ? null : <circle cx="120" cy="32" r="23" fill={fonce(c, .86)} />;
    case 'tresses': return <>{ronds([[54, 128, 14], [50, 150, 14], [47, 172, 13], [45, 192, 12], [186, 128, 14], [190, 150, 14], [193, 172, 13], [195, 192, 12]], c)}<path d="M33 200h24v7H33zM183 200h24v7h-24z" fill="#ffd21f" /></>;
    default: return null;
  }
}
function Devant({ a }: { a: Avatar }) {
  const c = a.cheveux;
  switch (a.coiffure) {
    case 'court': return <path d="M57 112C48 60 82 36 122 36C164 36 192 62 183 112C178 96 170 86 158 78C134 90 100 88 82 76C70 86 62 98 57 112Z" fill={c} />;
    case 'brosse': return <path d="M57 104C52 82 56 66 64 58L66 40L82 48L90 30L104 42L118 26L132 42L148 30L156 48L172 40L176 58C186 68 188 86 183 104C174 86 160 78 120 78C80 78 66 86 57 104Z" fill={c} />;
    case 'boucles': return <>{ronds([[74, 76, 18], [96, 60, 20], [120, 54, 21], [144, 60, 20], [166, 76, 18], [88, 80, 13], [152, 80, 13], [110, 74, 14], [132, 74, 14]], c)}</>;
    case 'afro': return <path d="M58 110C50 66 82 50 120 50C158 50 190 66 182 110C170 88 148 80 120 80C92 80 70 88 58 110Z" fill={c} />;
    case 'carre': return <path d="M56 104C50 62 82 44 120 44C158 44 190 62 184 104C160 94 80 94 56 104Z" fill={c} />;
    case 'long': return <path d="M56 124C48 74 80 44 120 44C160 44 192 74 184 124C172 110 142 92 122 62C106 90 70 106 56 124Z" fill={c} />;
    case 'chignon': case 'tresses': return <><path d="M57 110C50 66 82 46 120 46C158 46 190 66 183 110C172 86 148 74 120 72C92 74 68 86 57 110Z" fill={c} />{a.coiffure === 'tresses' && <path d="M120 47V72" stroke={fonce(c, .7)} strokeWidth="3" />}</>;
    default: return null;
  }
}
function Chapeau({ a }: { a: Avatar }) {
  const c = a.couleurChapeau, o = c === BRUN ? '#5a2430' : fonce(c, .76);
  switch (a.chapeau) {
    case 'casquette': return <><path d="M48 88C46 42 88 20 130 23C174 26 194 54 192 88C150 74 90 74 48 88Z" fill={c} /><path d="M42 90C82 70 158 70 198 90C190 102 168 96 120 94C72 96 50 102 42 90Z" fill={o} /></>;
    case 'visiere': return <><path d="M52 88C48 44 84 26 120 26C156 26 192 44 188 88Z" fill={c} /><path d="M120 26V88" stroke={o} strokeWidth="3" /><circle cx="120" cy="26" r="6" fill={o} /><path d="M70 86C110 74 176 74 216 92C218 102 200 106 180 102C146 96 106 96 70 98Z" fill={o} /></>;
    case 'bonnet': return <><circle cx="120" cy="24" r="17" fill={clair(c) ? o : '#fff'} /><path d="M52 92C46 46 82 30 120 30C158 30 194 46 188 92Z" fill={c} /><rect x="44" y="76" width="152" height="25" rx="12" fill={o} /></>;
    case 'beret': return <><path d="M124 30L130 16" stroke={o} strokeWidth="6" strokeLinecap="round" /><path d="M50 88C22 58 74 24 130 28C196 32 224 66 190 88C150 76 90 76 50 88Z" fill={c} /><path d="M52 86C92 72 148 72 188 86" stroke={o} strokeWidth="7" fill="none" strokeLinecap="round" /></>;
    case 'feutre': return <><path d="M64 82C62 36 78 24 100 28C113 32 127 32 140 28C162 24 178 36 176 82Z" fill={c} /><path d="M64 66C100 74 140 74 176 66V84H64Z" fill={o} /><ellipse cx="120" cy="86" rx="96" ry="13" fill={c} /></>;
    case 'voile': return <><path fillRule="evenodd" d="M120 30C62 30 42 78 44 130C46 178 40 200 28 232C84 250 156 250 212 232C200 200 194 178 196 130C198 78 178 30 120 30ZM120 72C84 72 72 96 72 126C72 164 94 196 120 196C146 196 168 164 168 126C168 96 156 72 120 72Z" fill={c} /><path d="M58 196C90 224 150 224 184 192" stroke={o} strokeWidth="5" fill="none" strokeLinecap="round" /></>;
    default: return null;
  }
}
function Tenue({ a, id }: { a: Avatar; id: string }) {
  const c = a.couleurTenue, o = c === BRUN ? '#5a2430' : fonce(c, .78);
  return <><path d={BUSTE} fill={c} />
    {a.tenue === 'mariniere' && <><clipPath id={id}><path d={BUSTE} /></clipPath><g clipPath={`url(#${id})`}><path d={BUSTE} fill={clair(c) ? BRUN : '#fff'} />{[198, 214, 230].map(y => <rect key={y} x="20" y={y} width="200" height="8" fill={c} />)}</g></>}
    {a.tenue === 'col' && <path d="M90 186L120 226L150 186Z" fill={rougi(a.peau, .1)} />}
    {a.tenue === 'veste' && <><path d="M90 186L120 240L150 186Z" fill={c === '#ffffff' ? '#ffd21f' : '#fff'} /><path d="M88 184L116 240H96L72 196ZM152 184L124 240H144L168 196Z" fill={o} /></>}
  </>;
}
function Col({ a }: { a: Avatar }) {
  const c = a.couleurTenue, o = c === BRUN ? '#5a2430' : fonce(c, .78);
  if (a.chapeau === 'voile') return null;
  switch (a.tenue) {
    case 'foulard': return <><path d="M74 178C100 200 140 200 166 178L176 202C142 222 98 222 64 202Z" fill={c === '#ffd21f' ? '#c4122f' : '#ffd21f'} /><path d="M144 200L172 196L166 238L146 238Z" fill={c === '#ffd21f' ? '#8f0b20' : '#f0bb00'} /></>;
    case 'pull': case 'mariniere': return <path d="M76 184C100 206 140 206 164 184L170 196C142 220 98 220 70 196Z" fill={o} />;
    case 'chemise': return <><path d="M76 180L120 206L98 228L64 194ZM164 180L120 206L142 228L176 194Z" fill={clair(c) ? o : '#fff'} /><circle cx="120" cy="224" r="3.5" fill={clair(c) ? BRUN : '#fff'} /></>;
    default: return null;
  }
}
function Lunettes({ a }: { a: Avatar }) {
  if (a.lunettes === 'aucune') return null; const s = a.lunettes === 'soleil', f = s ? BRUN : '#ffffff40';
  return <g stroke={BRUN} strokeWidth="5" fill={f}>{a.lunettes === 'rondes' ? <><circle cx="97" cy="119" r="18" /><circle cx="143" cy="119" r="18" /></> : <><rect x="76" y="104" width="38" height="29" rx={s ? 12 : 6} /><rect x="126" y="104" width="38" height="29" rx={s ? 12 : 6} /></>}<path d="M114 117Q120 112 126 117M77 115L64 111M163 115L176 111" fill="none" />{s && <path d="M84 113L92 111M134 113L142 111" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}</g>;
}
export function Perso({ humeur, parle, a = DJOSEF, fige }: { humeur: Humeur; parle?: boolean; a?: Avatar; fige?: boolean }) {
  const calme = !!useReducedMotion() || !!fige, id = useId(), [s, b, o] = T[humeur], t = { duration: calme ? 0 : 0.35 };
  const voile = a.chapeau === 'voile', coiffe = a.chapeau !== 'aucun', peau = a.peau, ombre = rougi(peau, .14), joue = rougi(peau, .2), poil = a.cheveux;
  const [x, r] = a.forme === 'rond' ? [56, 62] : a.forme === 'carre' ? [60, 32] : [62, 54], grosse = a.barbe === 'moustache';
  const sourcil = peau === '#623a26' && ['#2a0a10', '#6b3a1e'].includes(poil) ? '#1c0509' : a.coiffure === 'chauve' && poil === '#ffffff' ? '#fff' : fonce(poil, .9);
  const visage = <>
    {a.taches && <g fill={rougi(peau, .4)}>{[[78, 134], [86, 140], [76, 144], [154, 140], [162, 134], [164, 144]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.4" />)}</g>}
    {[98, 142].map(x => <motion.ellipse key={x} cx={x} cy="118" rx="5.5" ry={o} fill={peau === '#623a26' ? '#1c0509' : BRUN} animate={calme ? {} : { scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, times: [0, 0.94, 0.97, 1], repeat: Infinity }} />)}
    {a.cils && <path d="M90 113L83 108M88 118L80 116M150 113L157 108M152 118L160 116" stroke={BRUN} strokeWidth="3.5" strokeLinecap="round" />}
    <motion.path d={s} initial={false} animate={{ d: s }} transition={t} fill="none" stroke={sourcil} strokeWidth="7" strokeLinecap="round" />
    {a.barbe === 'courte' && <><clipPath id={id + 'f'}><rect x={x} y="62" width={240 - 2 * x} height="132" rx={r} /></clipPath><path d={BARBE} fill={poil} opacity=".38" clipPath={`url(#${id}f)`} /></>}
    {a.barbe === 'pleine' && <path d={BARBE} fill={poil} />}
    {a.barbe === 'bouc' && <path d="M102 186C102 180 138 180 138 186C140 208 128 214 120 214C112 214 100 208 102 186Z" fill={poil} />}
    <g transform={grosse ? undefined : 'translate(0 -5)'}><path d={b} fill="#8f0b20" stroke={a.barbe === 'pleine' && !clair(poil) ? '#f2a7b8' : BRUN} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></g>
    {a.barbe === 'fine' && <path d="M120 155C108 149 95 153 86 161C98 166 112 165 120 160C128 165 142 166 154 161C145 153 132 149 120 155Z" fill={poil} />}
    {grosse && <path d="M120 146C104 138 80 144 68 164C88 170 108 168 120 157C132 168 152 170 172 164C160 144 136 138 120 146Z" fill={poil} />}
    <ellipse cx="120" cy="138" rx={grosse ? 18 : 14} ry={grosse ? 14 : 10} fill={rougi(peau, .25)} />
    <Lunettes a={a} />
  </>;
  return (
    <motion.svg key={humeur} aria-hidden viewBox="0 0 240 240" className="block h-full w-full" style={{ originY: 1 }}
      initial={calme ? false : { scaleY: 0.86, scaleX: 1.07 }} animate={{ scaleY: 1, scaleX: 1 }} transition={{ duration: 0.45, ease: saut }}>
      {!voile && a.coiffure !== 'chauve' && a.coiffure !== 'court' && a.coiffure !== 'brosse' && (a.coiffure === 'long' || a.coiffure === 'tresses') ? <Derriere a={a} chapeau={coiffe} /> : null}
      <Tenue a={a} id={id} />
      <motion.g animate={calme ? {} : parle ? { y: [0, -4, 0], rotate: [0, -1.5, 1.5, 0] } : { y: [0, 2, 0] }} transition={{ duration: parle ? 0.5 : 3, repeat: Infinity, ease: 'easeInOut' }}>
        {!voile && a.coiffure !== 'long' && a.coiffure !== 'tresses' && <Derriere a={a} chapeau={coiffe} />}
        {!voile && <><circle cx="62" cy="126" r="14" fill={ombre} /><circle cx="178" cy="126" r="14" fill={ombre} />{a.anneaux && <g fill="none" stroke="#ffd21f" strokeWidth="4"><circle cx="56" cy="146" r="8" /><circle cx="184" cy="146" r="8" /></g>}</>}
        <rect x={x} y="62" width={240 - 2 * x} height="132" rx={r} fill={peau} />
        <Col a={a} />
        <circle cx="80" cy="142" r="10" fill={joue} /><circle cx="160" cy="142" r="10" fill={joue} />
        {!voile && <Devant a={a} />}{visage}<Chapeau a={a} />
      </motion.g>
    </motion.svg>
  );
}
/** La tête dans un rond : bouton du compagnon, votes, et plus tard la liste d'amis. */
export function Rond({ a = DJOSEF, taille = 56, className = '' }: { a?: Avatar; taille?: number; className?: string }) {
  return <span aria-hidden className={`relative block shrink-0 overflow-hidden rounded-full ${className}`} style={{ width: taille, height: taille, background: a.fond }}><span className="absolute block" style={{ width: taille * 1.06, height: taille * 1.06, left: -taille * .03, top: taille * .05 }}><Perso humeur="content" a={a} fige /></span></span>;
}

import { motion, useReducedMotion } from 'motion/react';
import type { Humeur } from './lieux';
import { saut } from './courbes';
// Personnage provisoire : remplacer ce fichier par la vraie caricature.
const T: Record<Humeur, [string, string, number]> = {
  neutre: ['M88 104Q98 104 108 104M132 104Q142 104 152 104', 'M108 174Q120 174 132 174Q120 174 108 174', 6.5],
  content: ['M88 103Q98 97 108 103M132 103Q142 97 152 103', 'M102 170Q120 194 138 170Q120 172 102 170', 6],
  moqueur: ['M88 107Q98 106 108 106M132 101Q142 94 152 99', 'M106 176Q126 180 138 168Q126 180 106 176', 5],
  surpris: ['M88 101Q98 94 108 101M132 101Q142 94 152 101', 'M112 178Q120 190 128 178Q120 164 112 178', 8.5],
  raleur: ['M88 101Q98 105 108 109M132 109Q142 105 152 101', 'M106 180Q120 168 134 180Q120 168 106 180', 5],
  touche: ['M88 106Q98 103 108 100M132 100Q142 103 152 106', 'M110 173Q120 180 130 173Q120 180 110 173', 6.5],
};
export function Perso({ humeur, parle }: { humeur: Humeur; parle?: boolean }) {
  const calme = useReducedMotion(), [s, b, o] = T[humeur], t = { duration: calme ? 0 : 0.35 };
  return (
    <motion.svg key={humeur} aria-hidden viewBox="0 0 240 240" className="block h-full w-full" style={{ originY: 1 }}
      initial={calme ? false : { scaleY: 0.86, scaleX: 1.07 }} animate={{ scaleY: 1, scaleX: 1 }} transition={{ duration: 0.45, ease: saut }}>
      <path d="M26 240C30 198 74 184 120 184C166 184 210 198 214 240Z" fill="#1f4e68" />
      <motion.g animate={calme ? {} : parle ? { y: [0, -4, 0], rotate: [0, -1.5, 1.5, 0] } : { y: [0, 2, 0] }} transition={{ duration: parle ? 0.5 : 3, repeat: Infinity, ease: 'easeInOut' }}>
        <circle cx="62" cy="126" r="14" fill="#e2a083" /><circle cx="178" cy="126" r="14" fill="#e2a083" />
        <rect x="62" y="62" width="116" height="132" rx="54" fill="#f3bc9b" />
        <path d="M74 178C100 200 140 200 166 178L176 202C142 222 98 222 64 202Z" fill="#ffd21f" /><path d="M144 200L172 196L166 238L146 238Z" fill="#f0bb00" />
        <circle cx="82" cy="140" r="10" fill="#ec9a80" /><circle cx="158" cy="140" r="10" fill="#ec9a80" />
        {[98, 142].map(x => <motion.ellipse key={x} cx={x} cy="118" rx="5.5" ry={o} fill="#2a0a10" animate={calme ? {} : { scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4, times: [0, 0.94, 0.97, 1], repeat: Infinity }} />)}
        <motion.path d={s} initial={false} animate={{ d: s }} transition={t} fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" />
        <path d={b} fill="#8f0b20" stroke="#2a0a10" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M120 146C104 138 80 144 68 164C88 170 108 168 120 157C132 168 152 170 172 164C160 144 136 138 120 146Z" fill="#fff" />
        <ellipse cx="120" cy="136" rx="18" ry="14" fill="#e08b6b" />
        <path d="M48 88C46 42 88 20 130 23C174 26 194 54 192 88C150 74 90 74 48 88Z" fill="#2a0a10" />
        <path d="M42 90C82 70 158 70 198 90C190 102 168 96 120 94C72 96 50 102 42 90Z" fill="#5a2430" />
      </motion.g>
    </motion.svg>
  );
}

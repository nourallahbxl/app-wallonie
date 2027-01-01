// Dates locales « AAAA-MM-JJ ». Jamais toISOString : elle décale d'un jour le soir.
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const date = (s: string) => new Date(s + 'T12:00');
export const plus = (s: string, n: number) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d); };
export const ecart = (a: string, b: string) => Math.round((date(b).getTime() - date(a).getTime()) / 864e5);
export const long = (s: string) => date(s).toLocaleDateString('fr-BE', { weekday: 'long', day: 'numeric', month: 'long' });
export const court = (s: string) => date(s).toLocaleDateString('fr-BE', { weekday: 'short' }).replace('.', '');
export const nb = (h: string) => { const [a, b] = h.split(':').map(Number); return a + b / 60; };
export const heure = (h: number) => { const m = Math.round(h * 60); return `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`; };

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';
const p = (d: string) => path.resolve(import.meta.dirname, d);
const seul = process.env.SEUL === '1';   // SEUL=1 : tout dans un seul fichier .html, à ouvrir d'un double-clic
// Chaque publication a sa version : l'app ouverte la compare à version.json et se recharge si elle est en retard.
const version = seul ? '' : new Date().toISOString();
const ecrireVersion = { name: 'version', generateBundle(this: any) { if (version) this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version }) }); } };
export default defineConfig({
  define: { __VERSION__: JSON.stringify(version) },
  base: './',
  plugins: [react(), tailwindcss(), ecrireVersion, ...(seul ? [viteSingleFile()] : [])],
  resolve: { alias: { '@/registry': p('src/vendor/animate-ui'), '@workspace/ui/lib/utils': p('src/lib/utils.ts'), '@/lib/utils': p('src/lib/utils.ts') } },
  build: { outDir: seul ? 'dist-seul' : 'dist', chunkSizeWarningLimit: 2000, rollupOptions: { output: { entryFileNames: 'app-[hash].js', chunkFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]' } } },
});

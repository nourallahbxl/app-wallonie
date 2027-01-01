import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import path from 'node:path';
const p = (d: string) => path.resolve(import.meta.dirname, d);
const seul = process.env.SEUL === '1';   // SEUL=1 : tout dans un seul fichier .html, à ouvrir d'un double-clic
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), ...(seul ? [viteSingleFile()] : [])],
  resolve: { alias: { '@/registry': p('src/vendor/animate-ui'), '@workspace/ui/lib/utils': p('src/lib/utils.ts'), '@/lib/utils': p('src/lib/utils.ts') } },
  build: { outDir: seul ? 'dist-seul' : 'dist', chunkSizeWarningLimit: 2000, rollupOptions: { output: { entryFileNames: 'app.js', chunkFileNames: '[name].js', assetFileNames: '[name][extname]' } } },
});

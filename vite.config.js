import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function walkFilesRecursive(dir, rootDir = dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFilesRecursive(fullPath, rootDir));
    } else if (entry.isFile()) {
      const rel = path.relative(rootDir, fullPath).split(path.sep).join('/');
      results.push({ fullPath, rel });
    }
  }
  return results;
}

function verticeOfflineSwPlugin() {
  let resolvedOutDir = 'dist';
  let resolvedRoot = process.cwd();

  return {
    name: 'vertice-offline-sw-precache',
    apply: 'build',
    configResolved(config) {
      resolvedRoot = config.root || process.cwd();
      resolvedOutDir = config.build?.outDir || 'dist';
    },
    closeBundle() {
      const outDirAbs = path.resolve(resolvedRoot, resolvedOutDir);
      const swPath = path.join(outDirAbs, 'sw.js');
      if (!fs.existsSync(swPath)) return;

      const allFiles = walkFilesRecursive(outDirAbs)
        .filter(({ rel }) => {
          if (rel === 'sw.js' || rel === '.nojekyll') return false;
          if (rel.endsWith('.map')) return false;
          return true;
        })
        .sort((a, b) => a.rel.localeCompare(b.rel));

      const hash = crypto.createHash('sha256');
      for (const file of allFiles) {
        hash.update(file.rel);
        hash.update(fs.readFileSync(file.fullPath));
      }
      const buildVersion = hash.digest('hex').slice(0, 10);

      const precacheUrls = ['./'];
      if (allFiles.some(f => f.rel === 'index.html')) {
        precacheUrls.push('./index.html');
      }
      for (const file of allFiles) {
        if (file.rel === 'index.html') continue;
        precacheUrls.push(`./${file.rel}`);
      }

      const swSource = fs.readFileSync(swPath, 'utf8');
      const manifestJson = JSON.stringify(precacheUrls, null, 2);
      const updatedSw = swSource
        .replace(/__VERTICE_BUILD_VERSION__/g, () => buildVersion)
        .replace(
          /\/\* __VERTICE_PRECACHE_MANIFEST__ \*\/ \[[\s\S]*?\]/,
          () => manifestJson
        );

      fs.writeFileSync(swPath, updatedSw, 'utf8');

      const imagesCount = precacheUrls.filter(u => u.includes('/provas/')).length;
      console.log(
        `[vertice-pwa] sw.js precache atualizado: ${precacheUrls.length} arquivos (v${buildVersion}, ${imagesCount} imagens em provas/)`
      );
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), verticeOfflineSwPlugin()],
  server: {
    host: true,
    allowedHosts: true
  }
});

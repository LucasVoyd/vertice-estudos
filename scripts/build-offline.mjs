import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const PROVAS_DIR = path.join(PUBLIC_DIR, 'provas');
const OUTPUT_DIR = path.join(ROOT_DIR, 'dist-offline');
const TMP_BUILD_DIR = path.join(OUTPUT_DIR, '.tmp-build');
const OUTPUT_HTML = path.join(OUTPUT_DIR, 'vertice-estudos-offline.html');

const MIME_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

function walkFiles(dir, baseDir = dir) {
  const files = [];
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath, baseDir));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, fullPath).split(path.sep).join('/');
      files.push({ fullPath, rel });
    }
  }
  return files;
}

function fileToDataUri(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  const base64 = fs.readFileSync(filePath).toString('base64');
  return `data:${mime};base64,${base64}`;
}

function loadEmbeddedProvasMap() {
  const map = new Map();
  const files = walkFiles(PROVAS_DIR, PUBLIC_DIR).sort((a, b) => a.rel.localeCompare(b.rel));
  for (const file of files) {
    const relDot = `./${file.rel}`;
    map.set(relDot, {
      rel: file.rel,
      sizeBytes: fs.statSync(file.fullPath).size,
      dataUri: fileToDataUri(file.fullPath)
    });
  }
  return map;
}

function escapeInlineScript(jsCode) {
  return jsCode
    .replace(/<\/script/gi, '<\\/script')
    .replace(/<!--/g, '<\\!--');
}

function escapeInlineStyle(cssCode) {
  return cssCode.replace(/<\/style/gi, '<\\/style');
}

async function main() {
  const startedAt = Date.now();
  fs.rmSync(TMP_BUILD_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const provasMap = loadEmbeddedProvasMap();
  const faviconPath = path.join(PUBLIC_DIR, 'favicon.svg');
  const faviconDataUri = fs.existsSync(faviconPath) ? fileToDataUri(faviconPath) : null;

  await build({
    root: ROOT_DIR,
    configFile: false,
    base: './',
    publicDir: false,
    logLevel: 'warn',
    plugins: [react(), tailwindcss()],
    build: {
      outDir: TMP_BUILD_DIR,
      emptyOutDir: true,
      cssCodeSplit: false,
      assetsInlineLimit: 100_000_000,
      sourcemap: false,
      rolldownOptions: {
        input: path.resolve(ROOT_DIR, 'src/main.jsx'),
        output: {
          format: 'iife',
          name: 'VerticeEstudosPortable',
          codeSplitting: false,
          entryFileNames: 'bundle.js',
          assetFileNames: 'bundle.[ext]'
        }
      }
    }
  });

  const builtFiles = walkFiles(TMP_BUILD_DIR);
  const jsFiles = builtFiles.filter(f => f.rel.endsWith('.js'));
  const cssFiles = builtFiles.filter(f => f.rel.endsWith('.css'));

  if (jsFiles.length === 0) {
    throw new Error('Build offline não gerou bundle JavaScript.');
  }

  let jsBundle = jsFiles.map(f => fs.readFileSync(f.fullPath, 'utf8')).join('\n');
  const cssBundle = cssFiles.map(f => fs.readFileSync(f.fullPath, 'utf8')).join('\n');

  // Embute todas as imagens das provas (public/provas/**) em base64 no bundle JS
  let embeddedImagesCount = 0;
  for (const [relDot, info] of provasMap.entries()) {
    const escapedPath = relDot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escapedPath, 'g');
    const matches = jsBundle.match(regex);
    if (matches && matches.length > 0) {
      jsBundle = jsBundle.replace(regex, () => info.dataUri);
      embeddedImagesCount += 1;
    }
  }

  // Também embute o favicon em referências internas (ex.: notificações) se presente
  if (faviconDataUri) {
    jsBundle = jsBundle.replace(/\.\/favicon\.svg/g, () => faviconDataUri);
  }

  // Verificação estrita: garante que nenhuma referência externa a ./provas/ sobrou no bundle
  const leftoverProvasRefs = jsBundle.match(/\.\/provas\/[^\s"'`)]+/g) || [];
  if (leftoverProvasRefs.length > 0) {
    throw new Error(
      `Encontradas referências ./provas/ não embutidas no build offline: ${leftoverProvasRefs.join(', ')}`
    );
  }

  const indexTemplate = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');
  const headMatch = indexTemplate.match(/<head[^>]*>([\s\S]*?)<\/head>/i);
  let headInner = headMatch ? headMatch[1] : '';

  // Remove manifest externo (não aplicável a file://) e embute o favicon em base64
  headInner = headInner.replace(/<link[^>]*rel=["']manifest["'][^>]*>\s*/gi, '');
  if (faviconDataUri) {
    headInner = headInner.replace(
      /href=["']\.\/favicon\.svg["']/gi,
      () => `href="${faviconDataUri}"`
    );
  }

  const finalHtml = [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '  <head>',
    headInner.trimEnd(),
    '    <style>',
    escapeInlineStyle(cssBundle),
    '    </style>',
    '  </head>',
    '  <body>',
    '    <div id="root"></div>',
    '    <script>window.__VERTICE_PORTABLE_OFFLINE__ = true;</script>',
    '    <script>',
    escapeInlineScript(jsBundle),
    '    </script>',
    '  </body>',
    '</html>',
    ''
  ].join('\n');

  fs.writeFileSync(OUTPUT_HTML, finalHtml, 'utf8');
  fs.rmSync(TMP_BUILD_DIR, { recursive: true, force: true });

  // Verificação final do arquivo HTML gerado
  const hasExternalScript = /<script[^>]+src=/i.test(finalHtml);
  const hasExternalStylesheet = /<link[^>]+rel=["']stylesheet["']/i.test(finalHtml);
  if (hasExternalScript || hasExternalStylesheet) {
    throw new Error('O arquivo HTML portátil ainda contém tags externas de script ou stylesheet.');
  }

  const totalBytes = fs.statSync(OUTPUT_HTML).size;
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);
  const elapsedSec = ((Date.now() - startedAt) / 1000).toFixed(2);

  console.log('');
  console.log('✓ Build portátil 100% offline gerado com sucesso!');
  console.log(`  Arquivo: ${path.relative(ROOT_DIR, OUTPUT_HTML)} (${totalMb} MB)`);
  console.log(`  CSS embutido: ${cssFiles.length} arquivo(s) | JS embutido: ${jsFiles.length} bundle IIFE`);
  console.log(`  Imagens das provas embutidas em base64: ${embeddedImagesCount}/${provasMap.size}`);
  for (const [relDot, info] of provasMap.entries()) {
    console.log(`    - ${relDot} (${(info.sizeBytes / 1024).toFixed(1)} KB)`);
  }
  console.log(`  Tempo total: ${elapsedSec}s`);
  console.log('');
}

main().catch(err => {
  fs.rmSync(TMP_BUILD_DIR, { recursive: true, force: true });
  console.error('✗ Erro ao gerar build offline portátil:', err);
  process.exit(1);
});

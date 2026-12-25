import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const tmpDir = path.resolve(rootDir, '.tmp-single-html');
const outDir = path.resolve(rootDir, 'private-exports');
const outFile = path.resolve(outDir, 'mesin-digital-web.html');

function toDataUri(filePath, mimeType) {
  if (!fs.existsSync(filePath)) return null;
  const buf = fs.readFileSync(filePath);
  return `data:${mimeType};base64,${buf.toString('base64')}`;
}

try {
  console.log('Building single-file standalone HTML...');
  execSync('npx vite build', {
    cwd: rootDir,
    stdio: 'inherit',
    env: { ...process.env, SINGLE_FILE: 'true' },
  });

  const builtHtmlPath = path.resolve(tmpDir, 'index.html');
  if (!fs.existsSync(builtHtmlPath)) {
    throw new Error('Built index.html not found in .tmp-single-html');
  }

  let html = fs.readFileSync(builtHtmlPath, 'utf8');

  // Inline favicon and apple-touch-icon so the standalone HTML stays self-contained
  const svgIconUri = toDataUri(path.resolve(rootDir, 'public/icon.svg'), 'image/svg+xml');
  if (svgIconUri) {
    html = html.replace(
      /<link\b[^>]*rel=["']icon["'][^>]*href=["']\.?\/icon\.svg["'][^>]*\/?>/i,
      () => `<link rel="icon" type="image/svg+xml" href="${svgIconUri}" />`
    );
  }

  const appleIconUri = toDataUri(path.resolve(rootDir, 'public/apple-touch-icon.png'), 'image/png');
  if (appleIconUri) {
    html = html.replace(
      /<link\b[^>]*rel=["']apple-touch-icon["'][^>]*\/?>/i,
      () => `<link rel="apple-touch-icon" sizes="180x180" href="${appleIconUri}" />`
    );
  }

  // Strip manifest reference that would 404 when opened standalone via file://
  html = html.replace(/<link\b[^>]*rel=["']manifest["'][^>]*\/?>\s*/gi, '');

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(outFile, html, 'utf8');

  const stats = fs.statSync(outFile);
  console.log(
    `Single-file HTML saved to private-exports/mesin-digital-web.html (${(stats.size / (1024 * 1024)).toFixed(2)} MB)`
  );
} finally {
  if (fs.existsSync(tmpDir)) {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

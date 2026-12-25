import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

import type {Plugin} from 'vite';

const isSingleFileBuild = process.env.SINGLE_FILE === 'true';

function singleFileBundlePlugin(): Plugin {
  return {
    name: 'single-file-html-inline',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlKey = Object.keys(bundle).find((key) => key.endsWith('.html'));
      if (!htmlKey) return;
      const htmlChunk = bundle[htmlKey];
      if (!htmlChunk || htmlChunk.type !== 'asset') return;

      let html =
        typeof htmlChunk.source === 'string'
          ? htmlChunk.source
          : Buffer.from(htmlChunk.source).toString('utf8');

      // Inline generated stylesheet assets
      html = html.replace(
        /<link\b[^>]*rel=["']stylesheet["'][^>]*href=["']\/?([^"']+)["'][^>]*\/?>/gi,
        (fullMatch, href: string) => {
          const cleanHref = href.replace(/^\.\//, '');
          const asset = bundle[cleanHref];
          if (!asset || asset.type !== 'asset') return fullMatch;
          const css =
            typeof asset.source === 'string'
              ? asset.source
              : Buffer.from(asset.source).toString('utf8');
          const safeCss = css.replace(/<\/style/gi, '<\\/style');
          delete bundle[cleanHref];
          return `<style>${safeCss}</style>`;
        }
      );

      // Remove modulepreload hints pointing to chunks we inline
      html = html.replace(
        /<link\b[^>]*rel=["']modulepreload["'][^>]*href=["']\/?([^"']+)["'][^>]*\/?>\s*/gi,
        (fullMatch, href: string) => {
          const cleanHref = href.replace(/^\.\//, '');
          return bundle[cleanHref] ? '' : fullMatch;
        }
      );

      // Inline generated entry script chunk(s)
      html = html.replace(
        /<script\b[^>]*type=["']module["'][^>]*src=["']\/?([^"']+)["'][^>]*><\/script>/gi,
        (fullMatch, src: string) => {
          const cleanSrc = src.replace(/^\.\//, '');
          const chunk = bundle[cleanSrc];
          if (!chunk || chunk.type !== 'chunk') return fullMatch;
          const safeCode = chunk.code.replace(/<\/script/gi, '<\\/script');
          delete bundle[cleanSrc];
          return `<script type="module">${safeCode}</script>`;
        }
      );

      htmlChunk.source = html;
    },
  };
}

export default defineConfig(() => {
  return {
    base: isSingleFileBuild ? './' : '/',
    plugins: [
      react(),
      tailwindcss(),
      ...(isSingleFileBuild
        ? [singleFileBundlePlugin()]
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'icon.svg'],
              manifest: {
                id: '/',
                name: 'Mesin Aset Digital — Radena Digital',
                short_name: 'Mesin Aset',
                description:
                  'Portal Mesin Aset Digital: 1.420+ tools, eBook, kelas video, 427 prompt AI, dan 68 hook konten UMKM.',
                theme_color: '#0b2e66',
                background_color: '#f3f7fd',
                display: 'standalone',
                orientation: 'portrait-primary',
                start_url: '/',
                scope: '/',
                lang: 'id',
                icons: [
                  {
                    src: '/pwa-192x192.png',
                    sizes: '192x192',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: '/pwa-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'any',
                  },
                  {
                    src: '/pwa-maskable-512x512.png',
                    sizes: '512x512',
                    type: 'image/png',
                    purpose: 'maskable',
                  },
                ],
              },
              workbox: {
                maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
                globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
                navigateFallback: '/index.html',
                navigateFallbackDenylist: [/^\/api\//, /^\/assets\/aistudio\//, /^\/downloads\//],
                runtimeCaching: [
                  {
                    urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
                    handler: 'CacheFirst',
                    options: {
                      cacheName: 'google-fonts-cache',
                      expiration: {
                        maxEntries: 10,
                        maxAgeSeconds: 60 * 60 * 24 * 365,
                      },
                      cacheableResponse: {
                        statuses: [0, 200],
                      },
                    },
                  },
                  {
                    urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
                    handler: 'CacheFirst',
                    options: {
                      cacheName: 'gstatic-fonts-cache',
                      expiration: {
                        maxEntries: 10,
                        maxAgeSeconds: 60 * 60 * 24 * 365,
                      },
                      cacheableResponse: {
                        statuses: [0, 200],
                      },
                    },
                  },
                ],
              },
              devOptions: {
                enabled: true,
                type: 'module',
              },
            }),
            // Copies src/assets into dist/ so root-relative URLs like
            // "/src/assets/images/..." (e.g. generate_image output) still resolve
            // in production builds. Do not remove.
            {
              name: 'copy-unbundled-src-assets',
              apply: 'build',
              closeBundle(error?: Error): void {
                if (error) {
                  return;
                }
                const distDir = path.resolve(import.meta.dirname, 'dist');
                const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
                const distAssets = path.resolve(distDir, 'src/assets');
                if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
                  fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
                }
              },
            },
          ]),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    ...(isSingleFileBuild
      ? {
          build: {
            outDir: '.tmp-single-html',
            emptyOutDir: true,
            assetsInlineLimit: 100_000_000,
            cssCodeSplit: false,
            rollupOptions: {
              output: {
                inlineDynamicImports: true,
              },
            },
          },
        }
      : {}),
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});

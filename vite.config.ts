import { execSync } from 'node:child_process';
import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';
import { exemptFromRocketLoader } from './scripts/exempt-rocket-loader';

/** The api the dev server proxies `/api` to; same origin keeps the session cookie and the Origin check (`SITE_URL=http://localhost:5173`). */
const apiOrigin = process.env.API_ORIGIN ?? 'http://localhost:3000';

/**
 * The editor's chunks are named for what they are (`code-lang-python`, `code-editor-core`), not the bundler's
 * `dist-<hash>`, so a network tab tells them apart; the other chunks keep the default. All stay lazy.
 */
function chunkFileName(chunk: { moduleIds: string[] }) {
  const pack = chunk.moduleIds
    .map((id) => /@codemirror\/lang-([a-z]+)\//.exec(id)?.[1])
    .find(Boolean);
  if (pack) return `assets/code-lang-${pack}-[hash].js`;
  const isEditorCore = chunk.moduleIds.some((id) =>
    /@codemirror\/(?:state|view|language)\//.test(id),
  );
  return isEditorCore ? 'assets/code-editor-core-[hash].js' : 'assets/[name]-[hash].js';
}

/** What the footer shows as the served build: the commit it was built from and the build date (UTC). */
function buildCommit(): string {
  if (process.env.GIT_SHA) return process.env.GIT_SHA.slice(0, 7);
  try {
    return execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
  } catch {
    return 'dev';
  }
}

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    {
      name: 'exempt-rocket-loader',
      transformIndexHtml: { order: 'post', handler: exemptFromRocketLoader },
    },
  ],
  define: {
    __BUILD_DATE__: JSON.stringify(new Date().toISOString().slice(0, 10)),
    __APP_COMMIT__: JSON.stringify(buildCommit()),
  },
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      // The bare `cn` import (shadcn-vue's components) is this project's configured one; `cn/config` stays the package.
      { find: /^cn$/, replacement: fileURLToPath(new URL('./src/lib/cn.ts', import.meta.url)) },
    ],
  },
  build: { rollupOptions: { output: { chunkFileNames: chunkFileName } } },
  server: { port: 5173, strictPort: true, proxy: { '/api': { target: apiOrigin } } },
  preview: { port: 4173, strictPort: true, proxy: { '/api': { target: apiOrigin } } },
  test: {
    // Vitest returns '' for CSS ids by default; problem-tier.node.spec reads the theme files with `?raw`.
    css: { include: /\.css\?raw$/ },
    // Greetings and relative dates depend on the local hour.
    env: { TZ: 'UTC' },
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      // No DOM and no setup.ts: about three times faster per file than jsdom.
      {
        extends: true,
        test: { name: 'node', environment: 'node', include: ['src/**/*.node.spec.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'dom',
          environment: 'jsdom',
          // The first test of a file also loads the page's lazy parts, which takes over 5 s on a busy machine.
          testTimeout: 20_000,
          setupFiles: ['src/test/setup.ts'],
          include: ['src/**/*.spec.ts'],
          exclude: ['src/**/*.node.spec.ts'],
        },
      },
    ],
  },
});

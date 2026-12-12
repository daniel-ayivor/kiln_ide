import { build } from 'esbuild';

await build({
  entryPoints: ['src/electron/main.ts'],
  bundle: true,
  platform: 'node',
  format: 'esm',
  external: ['electron', 'node-pty', 'electron-updater', 'ai', '@ai-sdk/openai'],
  outfile: 'dist-electron/main.mjs',
});

await build({
  entryPoints: ['src/electron/preload.ts'],
  bundle: true,
  platform: 'node',
  format: 'cjs',
  external: ['electron'],
  outfile: 'dist-electron/preload.js',
});

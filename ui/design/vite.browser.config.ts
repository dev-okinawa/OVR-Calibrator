import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: false,
  build: {
    outDir: 'dist/browser',
    lib: { entry: 'src/browser.ts', formats: ['es'], fileName: () => 'ui.js', cssFileName: 'tokens' },
  },
});

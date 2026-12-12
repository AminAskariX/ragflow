import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// A separate MPA dev server: the app's HTML injection and router fallback
// must not rewrite this standalone test entry to the production index.html.
export default defineConfig({
  root: process.cwd(),
  appType: 'mpa',
  plugins: [react()],
  resolve: {
    alias: {
      '@/ee': resolve('src/ee-stub'),
      '@': resolve('src'),
      '@parent': resolve('../'),
    },
  },
  css: {
    modules: { localsConvention: 'camelCase' },
    postcss: './postcss.config.js',
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        additionalData: '@import "@/less/variable.less";\n@import "@/less/mixins.less";',
        modifyVars: { hack: 'true; @import "@/less/index.less";' },
      },
    },
  },
  server: { host: '127.0.0.1', strictPort: true },
});

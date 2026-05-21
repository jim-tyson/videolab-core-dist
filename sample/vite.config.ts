import { defineConfig } from 'vite';

// Use relative asset URLs so the built site works under any subpath
// (e.g. https://<user>.github.io/<repo>/) without further configuration.
export default defineConfig({
  base: './',
  server: {
    port: 5273,
    open: true,
    fs: {
      // Allow importing files from the parent repo (e.g. documentation/*.md).
      allow: ['..'],
    },
  },
});

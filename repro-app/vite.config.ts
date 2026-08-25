import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// Repro harness for https://github.com/timolins/react-hot-toast/issues/132
// Imports the library straight from its TypeScript source (not the built
// dist/) so that source-mapped debugger coverage lands on the real changed
// lines in ../src/core/store.ts.
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      'react-hot-toast': path.resolve(__dirname, '../src/index.ts'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5183,
    strictPort: true,
  },
});

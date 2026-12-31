import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { catalogPlugin } from './scripts/catalogPlugin';
import { socialPlugin } from './scripts/socialPlugin';
import { projectsPlugin } from './scripts/projectsPlugin';
import { apiDevPlugin } from './scripts/apiDevPlugin';

// https://vitejs.dev/config/
export default defineConfig({
  envDir: process.env.TRILHA_ENV_DIR,
  plugins: [react(), catalogPlugin(), socialPlugin(), projectsPlugin(), apiDevPlugin()],
  // Only reached through lazy chunks (editor colors and developer mode), so the dev server would
  // find them too late.
  optimizeDeps: {
    include: [
      'react-syntax-highlighter/dist/esm/prism-light',
      'react-syntax-highlighter/dist/esm/languages/prism/bash',
      'react-syntax-highlighter/dist/esm/languages/prism/css',
      'react-syntax-highlighter/dist/esm/languages/prism/diff',
      'react-syntax-highlighter/dist/esm/languages/prism/docker',
      'react-syntax-highlighter/dist/esm/languages/prism/hcl',
      'react-syntax-highlighter/dist/esm/languages/prism/json',
      'react-syntax-highlighter/dist/esm/languages/prism/markdown',
      'react-syntax-highlighter/dist/esm/languages/prism/markup',
      'react-syntax-highlighter/dist/esm/languages/prism/python',
      'react-syntax-highlighter/dist/esm/languages/prism/sql',
      'react-syntax-highlighter/dist/esm/languages/prism/tsx',
      'react-syntax-highlighter/dist/esm/languages/prism/typescript',
      'react-syntax-highlighter/dist/esm/languages/prism/yaml',
    ],
  },
});

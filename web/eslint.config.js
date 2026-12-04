// ESLint flat config for /web. Formatting is Prettier's job (root .prettierrc).
import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import prettier from 'eslint-config-prettier/flat';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['dist/**', 'dev-dist/**']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: { ecmaVersion: 2022, globals: globals.browser },
    rules: {
      // coding-standards: no `any`, no unused vars/imports, no `var`.
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'no-var': 'error',
      'prefer-const': 'error',
    },
  },
  {
    // Build-time only: this module is rendered by scripts/prerender.mjs and
    // never reaches the browser, so fast refresh has no opinion worth having
    // about what it exports.
    files: ['src/site/entry-server.tsx', 'scripts/**'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  prettier,
]);

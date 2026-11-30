import js from '@eslint/js';
import globals from 'globals';
export default [
  { ignores: ['dist*/**', 'node_modules/**'] },
  js.configs.recommended,
  {
    files: ['src/**/*.js', 'examples/**/*.js'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['scripts/**/*.js', 'checks/**/*.js', '*.config.js'],
    languageOptions: { globals: globals.node },
  },
];

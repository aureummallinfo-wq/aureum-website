import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';
import { globalIgnores } from 'eslint/config';

const config = [...nextVitals, ...nextTypescript];
const eslintConfig = [
  ...config,
  globalIgnores(['wordpress-source/**']),
  {
    // The portable popup endpoint is plain CommonJS for Node/Express hosts outside Next.js.
    files: ['aureum-popup/api/**/*.js'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
];

export default eslintConfig;

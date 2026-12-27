import js from '@eslint/js'
import pluginVue from 'eslint-plugin-vue'
import vueTsEslintConfig from '@vue/eslint-config-typescript'
import reactHooks from 'eslint-plugin-react-hooks'
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended'

/**
 * ESLint Flat Config for Yiitap
 * Unified config for the whole monorepo (Vue 3 + React 19 + TypeScript).
 *
 * NOTE: Keep this as the ONLY eslint.config.js in the repository.
 * typescript-eslint infers `tsconfigRootDir` from the config file found on the
 * call stack; when ESLint loads several config files in one run (ESLint v10
 * looks up config per file), the inference becomes ambiguous and parsing fails
 * with "No tsconfigRootDir was set, and multiple candidate TSConfigRootDirs
 * are present".
 */
export default [
  // 1. Global ignores: Must be the first object in the array
  {
    name: 'yiitap/ignores',
    ignores: [
      '**/.analysis/**',
      '**/coverage/**',
      '**/dist/**',
      '**/node_modules/**',
      'packages/*/dist/**',
      'packages/*/types/**',
    ],
  },

  // 2. Base ESLint recommended rules
  js.configs.recommended,

  // 3. Vue 3 essential rules
  ...pluginVue.configs['flat/essential'],

  // 4. Vue + TypeScript official adapter
  // Automatically handles parsers for .vue, .ts and .tsx files
  ...vueTsEslintConfig(),

  // 5. React packages/apps: hooks rules + JSX parser option
  {
    name: 'yiitap/react',
    files: [
      'packages/react/**/*.{js,jsx,ts,tsx}',
      'apps/react/**/*.{js,jsx,ts,tsx}',
    ],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    plugins: {
      'react-hooks': reactHooks,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },

  // 6. Integrate Prettier as an ESLint rule
  eslintPluginPrettierRecommended,

  // 7. Project specific overrides and rules
  {
    name: 'yiitap/custom-rules',
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      parserOptions: {
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        // Common Node.js globals for Monorepo scripts
        process: 'readonly',
        __dirname: 'readonly',
        module: 'readonly',
      },
    },
    rules: {
      // Logic & General rules
      'no-cond-assign': 'off',
      'no-undef': 'off',
      'prefer-const': 'off',

      // Vue specific rules
      'vue/multi-word-component-names': 'off',

      // TypeScript specific rules (if needed)
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
    },
  },
]

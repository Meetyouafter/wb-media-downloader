import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import boundaries from 'eslint-plugin-boundaries'
import tseslint from 'typescript-eslint'

const fsdLayers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  {
    extends: [
      js.configs.recommended,
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
      jsxA11y.flatConfigs.recommended,
    ],
    files: ['**/*.{ts,tsx}'],
    plugins: { boundaries },
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      'import/resolver': {
        typescript: true,
      },
      'boundaries/elements': fsdLayers.map((type) => ({
        type,
        pattern: `src/${type}/**/*`,
      })),
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: fsdLayers.map((type, index) => ({
            from: { element: { type } },
            allow: { to: { element: { types: { anyOf: fsdLayers.slice(index) } } } },
          })),
        },
      ],
    },
  },
  ...fsdLayers
    .filter((layer) => layer !== 'shared')
    .map((layer) => ({
      files: [`src/${layer}/**/*.{ts,tsx}`],
      rules: {
        '@typescript-eslint/no-restricted-imports': [
          'error',
          {
            patterns: [
              {
                group: [`@${layer}/*`],
                message: `FSD: слайсы слоя ${layer} не импортируют друг друга — общий код опускается слоем ниже.`,
              },
            ],
          },
        ],
      },
    })),
  {
    files: ['**/*.test.{ts,tsx}', 'src/setupTests.ts'],
    languageOptions: {
      globals: { ...globals.jest, ...globals.node },
    },
  },
)

import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import jsxA11y from 'eslint-plugin-jsx-a11y'
import boundaries from 'eslint-plugin-boundaries'
import tseslint from 'typescript-eslint'

// Слои FSD сверху вниз. Зависимости идут только строго вниз.
const fsdLayers = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']

// Слои, нарезанные на слайсы. Слайсы одного слоя изолированы друг от друга: общий код
// опускается слоем ниже, а не импортируется вбок.
const slicedLayers = ['pages', 'widgets', 'features', 'entities']

const layerViolationMessage =
  'FSD: "{{from.element.type}}" не может импортировать "{{to.element.type}}". ' +
  'Зависимости идут только вниз (app → pages → widgets → features → entities → shared), ' +
  'слайсы одного слоя изолированы — общий код опускается слоем ниже.'

const entryPointViolationMessage =
  'FSD: "{{dependency.source}}" лезет во внутренности слайса. ' +
  'Снаружи доступен только его публичный API — index.ts.'

const publicApiOnlyPatterns = [
  {
    group: slicedLayers.concat('shared').map((layer) => `@${layer}/*/**`),
    message: 'FSD: импортируй публичный API слайса (@слой/слайс), а не файл внутри него.',
  },
  {
    group: ['@app/**'],
    message: 'FSD: слой app никто не импортирует, внутри него самого — относительные пути.',
  },
]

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
    languageOptions: {
      ecmaVersion: 2023,
      globals: globals.browser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { boundaries },
    settings: {
      'import/resolver': {
        typescript: true,
      },
      'boundaries/root-path': import.meta.dirname,
      'boundaries/ignore': ['src/setupTests.ts'],
      'boundaries/flag-as-external': { unresolvableAlias: false },
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app', partialMatch: false },
        ...slicedLayers.map((type) => ({
          type,
          pattern: `src/${type}/*`,
          capture: ['slice'],
          partialMatch: false,
        })),
        { type: 'shared', pattern: 'src/shared/*', capture: ['segment'], partialMatch: false },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          message: layerViolationMessage,
          policies: [
            ...fsdLayers.map((type, index) => ({
              from: { element: { type } },
              allow: { to: { element: { types: { anyOf: fsdLayers.slice(index + 1) } } } },
            })),
            {
              from: { element: { type: 'shared' } },
              allow: { to: { element: { type: 'shared' } } },
            },
            {
              disallow: { to: { element: { fileInternalPath: '!index.ts' } } },
              message: entryPointViolationMessage,
            },
          ],
        },
      ],
      'boundaries/no-unknown-files': 'error',
      'boundaries/no-unknown-dependencies': 'error',
    },
  },
  ...fsdLayers.map((layer) => ({
    files: [`src/${layer}/**/*.{ts,tsx}`],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            ...publicApiOnlyPatterns,
            ...(slicedLayers.includes(layer)
              ? [
                  {
                    group: [`@${layer}/*`],
                    message: `FSD: слайсы слоя ${layer} не импортируют друг друга — общий код опускается слоем ниже.`,
                  },
                ]
              : []),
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
  {
    files: ['src/setupTests.ts'],
    rules: {
      '@typescript-eslint/no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: fsdLayers.map((layer) => `@${layer}/**`).concat('./**', '../**'),
              message:
                'setupTests — бутстрап Jest вне слоёв FSD, он не проверяется правилами архитектуры и потому не импортирует код проекта.',
            },
          ],
        },
      ],
    },
  },
)

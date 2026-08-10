/**
 * Структурная проверка FSD — то, чего не видит ESLint.
 */
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = fileURLToPath(new URL('../src', import.meta.url))

const LAYERS = ['app', 'pages', 'widgets', 'features', 'entities', 'shared']
const SLICED_LAYERS = ['pages', 'widgets', 'features', 'entities']
const SEGMENTS = ['api', 'config', 'lib', 'model', 'ui']
const PUBLIC_API = 'index.ts'

const SRC_EXCEPTIONS = ['setupTests.ts']

const problems = []

function report(path, message) {
  problems.push(`${path}\n  ${message}`)
}

function entries(path) {
  return readdirSync(path).sort()
}

function isDirectory(path) {
  return statSync(path).isDirectory()
}

function segmentName(entry) {
  return entry.replace(/\.tsx?$/, '')
}

function checkSlice(layer, slice) {
  const slicePath = join(SRC, layer, slice)
  const sliceEntries = entries(slicePath)

  if (!sliceEntries.includes(PUBLIC_API)) {
    report(
      `src/${layer}/${slice}`,
      `у слайса нет публичного API — добавь ${PUBLIC_API} и реэкспортируй из него то, что нужно снаружи.`,
    )
  }

  for (const entry of sliceEntries) {
    if (entry === PUBLIC_API) continue

    if (!SEGMENTS.includes(segmentName(entry))) {
      report(
        `src/${layer}/${slice}/${entry}`,
        `неизвестный сегмент. Внутри слайса допустимы только ${SEGMENTS.join(', ')} — папкой или одним файлом.`,
      )
    }
  }
}

function isAmbientOnly(path) {
  return entries(path).every((entry) => entry.endsWith('.d.ts'))
}

function checkSharedSegment(segment) {
  const segmentPath = join(SRC, 'shared', segment)

  if (isAmbientOnly(segmentPath)) return

  if (!entries(segmentPath).includes(PUBLIC_API)) {
    report(
      `src/shared/${segment}`,
      `у сегмента shared нет публичного API — добавь ${PUBLIC_API} и реэкспортируй из него то, что нужно снаружи.`,
    )
  }
}

for (const entry of entries(SRC)) {
  if (SRC_EXCEPTIONS.includes(entry)) continue

  const entryPath = join(SRC, entry)

  if (!isDirectory(entryPath) || !LAYERS.includes(entry)) {
    report(`src/${entry}`, `в корне src допустимы только слои: ${LAYERS.join(', ')}.`)
    continue
  }

  if (entry === 'app') continue

  for (const child of entries(entryPath)) {
    if (!isDirectory(join(entryPath, child))) {
      report(
        `src/${entry}/${child}`,
        entry === 'shared'
          ? 'в корне shared допустимы только сегменты-папки.'
          : 'в корне слоя допустимы только слайсы-папки.',
      )
      continue
    }

    if (entry === 'shared') {
      checkSharedSegment(child)
    } else if (SLICED_LAYERS.includes(entry)) {
      checkSlice(entry, child)
    }
  }
}

if (problems.length > 0) {
  console.error(`FSD: структура нарушена (${problems.length}).\n`)
  console.error(problems.join('\n\n'))
  process.exit(1)
}

console.log('FSD: структура в порядке.')

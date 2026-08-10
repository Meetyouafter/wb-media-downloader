import { TextDecoder, TextEncoder } from 'node:util'
import '@testing-library/jest-dom'

// `jest-environment-jsdom` не пробрасывает в окружение `TextDecoder`/`TextEncoder`, а `client-zip`
// читает их прямо при импорте модуля. Без этого падает любой тест, который тянет бочку
// `@shared/lib` и не мокает `createZip`.
Object.assign(globalThis, { TextDecoder, TextEncoder })

// jsdom (26.x) реализует `Blob` без `arrayBuffer()` — прочитать собранный архив или mp4 в тесте
// нечем. Дочитываем через `FileReader`, который в jsdom есть.
Blob.prototype.arrayBuffer = function arrayBuffer(this: Blob): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      resolve(reader.result as ArrayBuffer)
    }
    reader.onerror = () => {
      reject(reader.error ?? new Error('FileReader не смог прочитать Blob'))
    }

    reader.readAsArrayBuffer(this)
  })
}

/**
 * `mux.js` не поставляет типы и не описан в DefinitelyTyped, поэтому объявляем ровно ту
 * часть API, которой пользуемся: ремуксер MPEG-TS → fMP4 из `mux.js/lib/mp4/transmuxer`.
 *
 * Импортируется подпуть, а не корень пакета: корень тянет за собой ещё и демуксеры,
 * плейлисты и прочее, что в бандл ни к чему.
 */
declare module 'mux.js/lib/mp4/transmuxer' {
  interface TransmuxerOptions {
    /** `true` — на выходе один поток с обеими дорожками, а не отдельно видео и аудио. */
    remux?: boolean
  }

  /**
   * Оба поля `mux.js` выделяет под каждое событие заново (`new Uint8Array(...)`), не переиспользуя
   * буфер, — поэтому их можно копить и склеивать после `flush`. Отсюда же и `ArrayBuffer`
   * в параметре типа: разделяемой памяти здесь взяться неоткуда.
   */
  interface TransmuxedSegment {
    /** Заголовок fMP4 (`ftyp` + `moov`) — одинаковый для всех событий одного ремукса. */
    initSegment: Uint8Array<ArrayBuffer>
    /** Сами фрагменты (`moof` + `mdat`). */
    data: Uint8Array<ArrayBuffer>
  }

  export class Transmuxer {
    constructor(options?: TransmuxerOptions)
    on(event: 'data', listener: (segment: TransmuxedSegment) => void): void
    /** Скормить очередной кусок MPEG-TS. Разбор синхронный. */
    push(bytes: Uint8Array): void
    /** Дособорать хвост и отдать накопленное событиями `data`. */
    flush(): void
  }
}

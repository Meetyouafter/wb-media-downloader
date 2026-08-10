import { parseMediaPlaylist } from './parseMediaPlaylist'

const PLAYLIST_URL = 'https://videonme-basket-10.wbcontent.net/vol114/part60417/604174866/hls/1440p/index.m3u8'

/** Дословная копия ответа CDN для `nm = 604174866` (снят 2026-08-10). */
const WB_PLAYLIST = `#EXTM3U
#EXT-X-PLAYLIST-TYPE:VOD
#EXT-X-TARGETDURATION:5
#EXT-X-VERSION:3
#EXT-X-MEDIA-SEQUENCE:0
#EXTINF:4.433
1.ts
#EXTINF:2.6
2.ts
#EXTINF:2.866
3.ts
#EXTINF:1.533
4.ts
#EXT-X-ENDLIST
`

describe('parseMediaPlaylist', () => {
  it('разворачивает относительные пути сегментов в абсолютные, сохраняя порядок', () => {
    const base = 'https://videonme-basket-10.wbcontent.net/vol114/part60417/604174866/hls/1440p'

    expect(parseMediaPlaylist(WB_PLAYLIST, PLAYLIST_URL)).toEqual([
      `${base}/1.ts`,
      `${base}/2.ts`,
      `${base}/3.ts`,
      `${base}/4.ts`,
    ])
  })

  it('принимает сегменты, заданные абсолютным адресом', () => {
    const playlist = '#EXTM3U\n#EXTINF:4\nhttps://cdn.example/seg/1.ts\n#EXT-X-ENDLIST'

    expect(parseMediaPlaylist(playlist, PLAYLIST_URL)).toEqual(['https://cdn.example/seg/1.ts'])
  })

  it('не принимает ответ, не начинающийся с #EXTM3U', () => {
    expect(() => parseMediaPlaylist('<html>403</html>', PLAYLIST_URL)).toThrow(
      /не похож на HLS-плейлист/,
    )
  })

  it('не принимает плейлист без сегментов', () => {
    expect(() => parseMediaPlaylist('#EXTM3U\n#EXT-X-ENDLIST', PLAYLIST_URL)).toThrow(
      /нет ни одного сегмента/,
    )
  })

  it('отличает мастер-плейлист от списка сегментов', () => {
    const master = '#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=800000\n1080p/index.m3u8'

    expect(() => parseMediaPlaylist(master, PLAYLIST_URL)).toThrow(/мастер-плейлист/)
  })

  // Ремукс из MPEG-TS на fMP4 не работает: молча собрал бы битый файл вместо ошибки.
  it('распознаёт сегменты fMP4 по тегу EXT-X-MAP', () => {
    const fmp4 = '#EXTM3U\n#EXT-X-MAP:URI="init.mp4"\n#EXTINF:4\n1.m4s'

    expect(() => parseMediaPlaylist(fmp4, PLAYLIST_URL)).toThrow(/fMP4/)
  })

  it('распознаёт зашифрованное видео', () => {
    const encrypted = '#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI="key"\n#EXTINF:4\n1.ts'

    expect(() => parseMediaPlaylist(encrypted, PLAYLIST_URL)).toThrow(/зашифровано/)
  })

  it('не считает шифрованием отметку METHOD=NONE', () => {
    const playlist = '#EXTM3U\n#EXT-X-KEY:METHOD=NONE\n#EXTINF:4\n1.ts'

    expect(parseMediaPlaylist(playlist, PLAYLIST_URL)).toHaveLength(1)
  })
})

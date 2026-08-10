import { VideoQuality } from '@entities/cdn'

/** Имя плейлиста внутри директории качества. */
export const PLAYLIST_NAME = 'index.m3u8'
/** Порядок пробы качеств: от лучшего к худшему, берём первое доступное. */
export const VIDEO_QUALITY_ORDER = [VideoQuality.P1440, VideoQuality.P1080, VideoQuality.P720]

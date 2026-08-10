/** Почему ввод не стал артикулом: на каждую причину свой текст ошибки. */
export type ArticleErrorReason = 'empty' | 'invalid'
export type ParseArticleResult =
  | { ok: true; article: number }
  | { ok: false; reason: ArticleErrorReason }

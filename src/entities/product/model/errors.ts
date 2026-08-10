/**
 * Карточки под таким артикулом на CDN нет — файл `card.json` отвечает 404.
 *
 * Отдельный тип, потому что UI показывает это не как сбой, а как обычный результат поиска,
 * и потому что повторять такой запрос бессмысленно.
 */
export class ProductNotFoundError extends Error {
  constructor(nm: number) {
    super(`Карточка с артикулом ${String(nm)} не найдена`)
    this.name = 'ProductNotFoundError'
  }
}

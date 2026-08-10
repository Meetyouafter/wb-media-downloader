/**
 * Это единственный сетевой адрес приложения: всё остальное — файлы на CDN, включая саму
 * карточку товара, и их адреса вычисляются из артикула. API самого Wildberries не
 * используется — почему, в README.
 */
export const WB_UPSTREAMS_ENDPOINT = 'https://cdn.wbbasket.ru/api/v3/upstreams'

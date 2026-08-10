import { saveBlob } from './saveBlob'

/** В jsdom объектных URL нет вовсе — подменяем свойства целиком. */
const createObjectURL = jest.fn(() => 'blob:test')
const revokeObjectURL = jest.fn()

describe('saveBlob', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    URL.createObjectURL = createObjectURL
    URL.revokeObjectURL = revokeObjectURL
  })

  it('отдаёт файл под заданным именем', () => {
    const clicked: HTMLAnchorElement[] = []
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clicked.push(this)
    })

    saveBlob(new Blob(['zip']), '604174866_photos.zip')

    expect(clicked[0]?.download).toBe('604174866_photos.zip')
    expect(clicked[0]?.href).toBe('blob:test')
  })

  it('отзывает объектный URL, иначе архив останется в памяти вкладки', () => {
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined)

    saveBlob(new Blob(['zip']), 'photos.zip')

    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test')
  })

  it('отзывает URL, даже если клик сорвался', () => {
    jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {
      throw new Error('клик не прошёл')
    })

    expect(() => {
      saveBlob(new Blob(['zip']), 'photos.zip')
    }).toThrow('клик не прошёл')
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:test')
  })
})

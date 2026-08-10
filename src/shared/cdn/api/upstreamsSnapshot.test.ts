import { UPSTREAMS_SNAPSHOT } from './upstreamsSnapshot'

describe('UPSTREAMS_SNAPSHOT', () => {
  const hosts = UPSTREAMS_SNAPSHOT.recommend.mediabasket_route_map.flatMap((map) => map.hosts)

  it('покрывает тома без дыр и пересечений', () => {
    const gaps = hosts.filter((host, index) => {
      const previous = hosts[index - 1]
      return previous !== undefined && host.vol_range_from !== previous.vol_range_to + 1
    })

    expect(gaps).toEqual([])
  })
})

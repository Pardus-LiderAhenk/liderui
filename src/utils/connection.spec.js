import { tunnelUrl, isInsecure } from './connection'

describe('connection', () => {
  it('builds the remote access tunnel on the protocol of the page', () => {
    expect(tunnelUrl({ protocol: 'https:', host: 'lider:8443' })).toBe('https://lider:8443/tunnel')
    expect(tunnelUrl({ protocol: 'http:', host: 'lider:8080' })).toBe('http://lider:8080/tunnel')
  })

  it('finds a plain connection to another computer insecure', () => {
    expect(isInsecure({ protocol: 'http:', hostname: '10.0.0.5' })).toBe(true)
    expect(isInsecure({ protocol: 'http:', hostname: 'lider.kurum.local' })).toBe(true)
  })

  it.each([
    [{ protocol: 'http:', hostname: 'localhost' }],
    [{ protocol: 'http:', hostname: '127.0.0.1' }],
    [{ protocol: 'https:', hostname: '10.0.0.5' }],
  ])('does not find %p insecure', (location) => {
    expect(isInsecure(location)).toBe(false)
  })
})

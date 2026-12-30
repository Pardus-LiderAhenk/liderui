import { isPackageName, isInterfaceName, isIPv4, isIP, isNetmask, isHostname, isHostnameList } from './validators'

describe('isPackageName', () => {
  it.each(['firefox-esr', 'libstdc++6', 'libc6:amd64', 'python3.11', 'g++', '0ad'])('accepts %s', (name) => {
    expect(isPackageName(name)).toBe(true)
  })

  it.each(['', ' ', null, undefined, 5, '-V', '--help', 'a b', 'bash;id', '$(id)', '`id`', 'a|b', 'a\nb', 'bash\n', 'a/b', 'ağ'])(
    'rejects %p', (name) => {
      expect(isPackageName(name)).toBe(false)
    })
})

const cases = (fn, valid, invalid) => {
  it.each(valid)('accepts %p', (value) => expect(fn(value)).toBe(true))
  it.each(invalid)('rejects %p', (value) => expect(fn(value)).toBe(false))
}

describe('isInterfaceName', () => cases(isInterfaceName,
  ['eth0', 'eth0:1', 'eth0.10', 'enp0s3', 'br-lan', 'wlx001122334455'],
  ['', null, undefined, '-a', 'eth0 inet', 'eth0\nup id', 'eth0\t', 'wlx0011223344556']))

describe('isIPv4', () => cases(isIPv4,
  ['10.0.0.1', '255.255.255.255', '0.0.0.0'],
  ['', null, '10.0.0.256', '10.0.0', '10.0.0.1.2', '01.0.0.1', '10.0.0.1\npost-up id', '10.0.0.1 ', 'fd00::1']))

describe('isIP', () => cases(isIP,
  ['10.0.0.1', 'fd00::1', '::1', '::ffff:10.0.0.1', '2001:db8::53'],
  ['', null, 'dc1', '10.0.0.999', '1:2:z', 'fe80::1%eth0', '::1;id', '[::1]', 'fd00::1\n']))

describe('isNetmask', () => cases(isNetmask,
  ['255.255.255.0', '255.255.255.255', '255.255.240.0', '0', '24', '32'],
  ['', null, '33', '255.0.255.0', '0.0.0.255', '255.255.255.1', '24\n', '24 ', '-1']))

describe('isHostname', () => cases(isHostname,
  ['dc1', 'dc1.ornek.local', 'DC_1', 'a'.repeat(63) + '.local'],
  ['', null, '-dc1', 'dc1-', 'dc1.', 'a..b', 'dc1 dc2', 'dc1\n', 'şube', 'a'.repeat(64), Array(5).fill('a'.repeat(60)).join('.')]))

describe('isHostnameList', () => cases(isHostnameList,
  ['srv1', 'srv1 srv1.ornek.local', 'srv1\tsrv2', 'a.local b.local'],
  ['', null, 'srv1\nsrv2', 'srv1\rsrv2', 'srv1 #x', ' srv1', 'srv1 ']))

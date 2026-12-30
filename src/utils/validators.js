/**
 * Checks for values that are sent to agents.
 * Lider applies the same rules, these are only for showing the error in the form.
 */

const PACKAGE_NAME = /^[A-Za-z0-9][A-Za-z0-9+._-]*(:[a-z0-9]+)?$/

const matches = (pattern, value) => typeof value === 'string' && pattern.test(value)

export function isPackageName(value) {
  return matches(PACKAGE_NAME, value)
}

// NetBIOS names with underscore are accepted
const HOST_LABEL = '[A-Za-z0-9_](?:[A-Za-z0-9_-]{0,61}[A-Za-z0-9_])?'
const HOSTNAME = new RegExp(`^${HOST_LABEL}(?:\\.${HOST_LABEL})*$`)
const HOSTNAME_LIST = new RegExp(`^${HOST_LABEL}(?:\\.${HOST_LABEL})*(?:[ \\t]+${HOST_LABEL}(?:\\.${HOST_LABEL})*)*$`)
// the kernel accepts 15 characters
const INTERFACE_NAME = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,14}$/
const IPV4 = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.(?!$)|$)){4}$/
const IPV6_CHARACTERS = /^[0-9A-Fa-f:.]{2,45}$/
const PREFIX_LENGTH = /^(?:[0-9]|[12][0-9]|3[0-2])$/

export function isInterfaceName(value) {
  return matches(INTERFACE_NAME, value)
}

export function isIPv4(value) {
  return matches(IPV4, value)
}

export function isIP(value) {
  if (isIPv4(value)) {
    return true
  }
  if (!matches(IPV6_CHARACTERS, value) || !value.includes(':')) {
    return false
  }
  try {
    // the URL parser of the browser checks the IPv6 syntax
    new URL(`http://[${value}]/`)
    return true
  } catch (e) {
    return false
  }
}

/** Both 255.255.255.0 and 24 are accepted */
export function isNetmask(value) {
  if (matches(PREFIX_LENGTH, value)) {
    return true
  }
  if (!isIPv4(value)) {
    return false
  }
  const bits = value.split('.').map((part) => Number(part).toString(2).padStart(8, '0')).join('')
  // the bits after the first zero must be zero
  return !bits.includes('01')
}

export function isHostname(value) {
  return matches(HOSTNAME, value) && value.length <= 253
}

/** Names separated by spaces, as in /etc/hosts and /etc/resolv.conf */
export function isHostnameList(value) {
  return matches(HOSTNAME_LIST, value)
}

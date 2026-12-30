/**
 * How the page reaches Lider (ZA-26122216004).
 */

// a page opened on the Lider server itself does not cross the network
const LOCAL_HOSTS = ['localhost', '127.0.0.1']

/** Address of the remote access tunnel, on the protocol of the page: a page on HTTPS may not call HTTP. */
export function tunnelUrl(location) {
  return `${location.protocol}//${location.host}/tunnel`
}

/** True when the page came over plain HTTP from another computer: the password goes readable on the network. */
export function isInsecure(location) {
  return location.protocol === 'http:' && !LOCAL_HOSTS.includes(location.hostname)
}

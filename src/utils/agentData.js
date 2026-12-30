/**
 * Reads the disk lists that agents send as the text of a Python list:
 * [{'name': 'sda', 'type': 'HDD', 'total': 982341, 'used': 170668}]
 *
 * The text comes from the client, which can be compromised. It must never be run
 * as code, so it is turned into JSON and only parsed.
 */

// far more than the disks of a computer need
const MAX_LENGTH = 20000
const PYTHON_TOKEN = /'((?:[^'\\]|\\.)*)'|"(?:[^"\\]|\\.)*"|\b(?:None|True|False)\b/g
const PYTHON_WORDS = { None: 'null', True: 'true', False: 'false' }

const toJson = (text) => text.replace(PYTHON_TOKEN, (token, singleQuoted) => {
  if (singleQuoted !== undefined) {
    return '"' + singleQuoted.replace(/\\.|"/g, (part) => {
      if (part === "\\'") return "'"
      return part === '"' ? '\\"' : part
    }) + '"'
  }
  return PYTHON_WORDS[token] || token
})

/** @return {Object[]} the disks, empty if the value is missing or is not a list */
export function parseDiskList(value) {
  if (typeof value !== 'string' || value.length > MAX_LENGTH) {
    return []
  }
  try {
    const list = JSON.parse(toJson(value))
    return Array.isArray(list)
      ? list.filter((disk) => disk !== null && typeof disk === 'object' && !Array.isArray(disk))
      : []
  } catch (e) {
    return []
  }
}

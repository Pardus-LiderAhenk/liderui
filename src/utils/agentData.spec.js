import { parseDiskList } from './agentData'
import ResourceUsage from '@/views/ComputerManagement/Plugins/Task/System/ResourceUsage.vue'
import AgentInfo from '@/views/ComputerManagement/Plugins/Task/System/AgentInfo.vue'
import AgentDetailDialog from '@/views/Reports/AgentReport/Dialogs/AgentDetailDialog.vue'

const HDD = "[{'name': 'sda', 'type': 'HDD', 'total': 982341, 'used': 170668}]"
const SSD = "[{'name': 'nvme0n1', 'type': 'SSD', 'total': 512110, 'used': 1000}]"
const sda = { name: 'sda', type: 'HDD', total: 982341, used: 170668 }
const nvme = { name: 'nvme0n1', type: 'SSD', total: 512110, used: 1000 }
const ATTACK = "[{'name': (window.attacked = true), 'total': 1, 'used': 1}]"

describe('parseDiskList', () => {
  it('reads the list of the agent', () => {
    expect(parseDiskList(HDD)).toEqual([sda])
    expect(parseDiskList('[]')).toEqual([])
  })

  it('reads JSON and the other forms of Python values', () => {
    expect(parseDiskList(JSON.stringify([sda]))).toEqual([sda])
    expect(parseDiskList(`[{'a': None, 'b': True, 'c': "it's", 'd': 'say "None"', 'e': 'it\\'s', 'f': 'x\\\\'}]`))
      .toEqual([{ a: null, b: true, c: "it's", d: 'say "None"', e: "it's", f: 'x\\' }])
  })

  it.each([undefined, null, [], '', 'undefined', 'None', '{}', "[{'name': 'sda'"])(
    'gives an empty list for %p', (value) => {
      expect(parseDiskList(value)).toEqual([])
    })

  it('does not read a text that is too long', () => {
    expect(parseDiskList(HDD + ' '.repeat(20000))).toEqual([])
  })

  it('keeps only objects', () => {
    expect(parseDiskList("[1, None, 'a', [], {'name': 'sda'}]")).toEqual([{ name: 'sda' }])
  })
})

describe('disk information of a client', () => {
  const values = (hdd, ssd) => ({ 'hardware.disk.hdd.info': hdd, 'hardware.disk.ssd.info': ssd })
  const properties = (hdd, ssd) => Object.entries(values(hdd, ssd))
    .map(([propertyName, propertyValue]) => ({ propertyName, propertyValue }))

  const report = (hdd, ssd) => AgentDetailDialog.methods.getDiskList.call({
    ...AgentDetailDialog.methods, selectedAgent: { properties: properties(hdd, ssd) }
  })
  const info = (hdd, ssd) => AgentInfo.methods.getDiskValue.call({
    ...AgentInfo.methods, selectedLiderNode: { type: 'AHENK' }, selectedAgentInfo: { properties: properties(hdd, ssd) }
  })
  const usage = (hdd, ssd) => {
    const vm = {
      ...ResourceUsage.methods,
      returnOptionForChart: jest.fn(), renderChartDisk: jest.fn(), renderMemoryDisk: jest.fn()
    }
    vm.getResourceUsage({
      commandClsId: 'RESOURCE_INFO_FETCHER',
      result: { responseDataStr: JSON.stringify(values(hdd, ssd)) }
    })
    return vm.hddDisk
  }

  afterEach(() => { delete window.attacked })

  it('is shown as before', () => {
    expect(report(HDD, SSD)).toEqual([sda, nvme])
    expect(info(HDD, SSD)).toEqual([nvme, sda])
    expect(usage(HDD, SSD)).toEqual([
      { name: 'sda', type: 'HDD', total: '982.34', used: '170.67', available: '811.67' },
      { name: 'nvme0n1', type: 'SSD', total: '512.11', used: '1.00', available: '511.11' }
    ])
  })

  it.each([['report', report], ['info', info], ['usage', usage]])('is not run as code in %s', (name, read) => {
    expect(read(ATTACK, ATTACK)).toEqual([])
    expect(window.attacked).toBeUndefined()
  })
})

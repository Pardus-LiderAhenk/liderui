import { shallowMount } from '@vue/test-utils'
import HostManager from './HostManager.vue'

const mountForm = () => shallowMount(HostManager, {
  global: { mocks: { $t: (key) => key }, stubs: {
    Dialog: true, Dropdown: true, InputText: true, Button: true, Column: true, Badge: true,
    // a string stub is an element, its read-only scrollHeight cannot take the prop
    DataTable: { props: ['scrollHeight'], template: '<div />' }
  } }
})

describe('HostManager.vue', () => {
  it.each([['10.0.0.1', 'srv1 srv1.a.local'], ['fd00::1', 'srv_1']])('sends %p %p', (ip, hostname) => {
    const wrapper = mountForm()
    Object.assign(wrapper.vm.hostForm, { ipAddress: ' ' + ip, hostname: hostname + ' ' })
    wrapper.vm.addHost()
    expect(wrapper.emitted().sendHostTask[0]).toEqual([{ ip, hostname, is_active: true }, 'ADD_HOST'])
  })

  it.each([
    ['ipAddress', 'dc1', 'ip_address_invalid'],
    ['hostname', 'srv1\n6.6.6.6 bank', 'hostname_invalid'],
    ['hostname', '', 'domain_name_warn'],
  ])('does not send %s = %p', (field, value, warning) => {
    const wrapper = mountForm()
    Object.assign(wrapper.vm.hostForm, { ipAddress: '10.0.0.1', hostname: 'srv1', [field]: value })
    wrapper.vm.addHost()
    expect(wrapper.emitted().sendHostTask).toBeUndefined()
    expect(wrapper.vm.validationForm[field]).toBe(warning)
  })
})

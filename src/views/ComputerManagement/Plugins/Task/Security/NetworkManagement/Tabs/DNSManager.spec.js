import { shallowMount } from '@vue/test-utils'
import DNSManager from './DNSManager.vue'

const mountForm = () => shallowMount(DNSManager, {
  global: { mocks: { $t: (key) => key }, stubs: {
    Dialog: true, Dropdown: true, InputText: true, Button: true, Column: true, Badge: true,
    // a string stub is an element, its read-only scrollHeight cannot take the prop
    DataTable: { props: ['scrollHeight'], template: '<div />' }
  } }
})

describe('DNSManager.vue', () => {
  it.each([
    ['nameserver', ' 10.0.0.53 ', [{ ip: '10.0.0.53', is_active: true }, 'ADD_DNS']],
    ['nameserver', 'fd00::53', [{ ip: 'fd00::53', is_active: true }, 'ADD_DNS']],
    ['search', 'a.local b.local', [{ domain: 'a.local b.local' }, 'ADD_DOMAIN']],
  ])('sends %s %p', (type, value, expected) => {
    const wrapper = mountForm()
    wrapper.vm.type = { label: type, value: type }
    wrapper.vm.dnsName = value
    wrapper.vm.addDNS()
    expect(wrapper.emitted().sendDnsTask[0]).toEqual(expected)
  })

  it.each([
    ['nameserver', 'dns.a.local', 'ip_address_invalid'],
    ['nameserver', '10.0.0.1\nsearch x', 'ip_address_invalid'],
    ['search', 'a.local\nnameserver 6.6.6.6', 'domain_name_invalid'],
    ['nameserver', '  ', 'dns_name_warn'],
  ])('does not send %s %p', (type, value, warning) => {
    const wrapper = mountForm()
    wrapper.vm.type = { label: type, value: type }
    wrapper.vm.dnsName = value
    wrapper.vm.addDNS()
    expect(wrapper.emitted().sendDnsTask).toBeUndefined()
    expect(wrapper.vm.validationDnsName).toBe(warning)
  })
})

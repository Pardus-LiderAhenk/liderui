import { shallowMount } from '@vue/test-utils'
import NetworkInterfacesManager from './NetworkInterfacesManager.vue'

const mountForm = () => shallowMount(NetworkInterfacesManager, {
  global: { mocks: { $t: (key) => key }, stubs: {
    Dialog: true, Dropdown: true, InputText: true, Button: true, Column: true, Badge: true,
    // a string stub is an element, its read-only scrollHeight cannot take the prop
    DataTable: { props: ['scrollHeight'], template: '<div />' }
  } }
})

const fill = (vm, values) => Object.assign(vm.networkForm,
  { name: 'eth0', ipAddress: '10.0.0.5', netmask: '255.255.255.0', gateway: '10.0.0.1', ...values })

describe('NetworkInterfacesManager.vue', () => {
  it('sends valid values without surrounding spaces', () => {
    const wrapper = mountForm()
    fill(wrapper.vm, { name: ' eth0:1 ', ipAddress: ' 10.0.0.5', netmask: '24 ' })
    wrapper.vm.addNetworkInterfaces()
    expect(wrapper.emitted().sendNetworkInterfacesTask[0]).toEqual([{
      ip: '10.0.0.5', name: 'eth0:1', is_active: true, netmask: '24', gateway: '10.0.0.1', type: 'STATIC'
    }, 'ADD_NETWORK'])
  })

  it.each([
    ['gateway', '10.0.0.1\npost-up id', 'gateway_invalid'],
    ['ipAddress', '10.0.0.999', 'ip_address_invalid'],
    ['netmask', '255.0.255.0', 'netmask_invalid'],
    ['name', 'eth0 inet', 'interface_name_invalid'],
    ['gateway', ' ', 'gateway_name_warn'],
    ['name', '', 'network_name_warn'],
  ])('does not send %s = %p', (field, value, warning) => {
    const wrapper = mountForm()
    fill(wrapper.vm, { [field]: value })
    wrapper.vm.addNetworkInterfaces()
    expect(wrapper.emitted().sendNetworkInterfacesTask).toBeUndefined()
    expect(wrapper.vm.validationForm[field]).toBe(warning)
  })

  it('does not check the address fields for DHCP', () => {
    const wrapper = mountForm()
    wrapper.vm.type = { label: 'dhcp', value: 'DHCP' }
    fill(wrapper.vm, { name: 'enp0s3', ipAddress: '', netmask: '', gateway: '' })
    wrapper.vm.addNetworkInterfaces()
    expect(wrapper.emitted().sendNetworkInterfacesTask[0][0]).toMatchObject({ name: 'enp0s3', type: 'DHCP' })
  })
})

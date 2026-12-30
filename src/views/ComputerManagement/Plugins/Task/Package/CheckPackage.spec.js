import { shallowMount } from '@vue/test-utils'
import { createStore } from 'vuex'
import CheckPackage from './CheckPackage.vue'

const mountForm = () => shallowMount(CheckPackage, {
  props: { pluginTask: { plugin: { name: 'package-manager' } } },
  global: {
    plugins: [createStore({ getters: { selectedLiderNode: () => ({}), selectedNodeType: () => 'computer' } })],
    mocks: { $t: (key) => key },
    stubs: ['base-plugin', 'Button', 'InputText', 'DataTable', 'Column']
  }
})

describe('CheckPackage.vue', () => {
  it('sends a valid name without surrounding spaces', () => {
    const { vm } = mountForm()
    vm.packageName = ' bash '
    vm.sendTaskCheckPackage('CHECK_PACKAGE')
    expect(vm.showTaskDialog).toBe(true)
    expect(vm.task.parameterMap.packageName).toBe('bash')
  })

  it.each([['bash;id', 'package_name_invalid'], ['  ', 'package_name_warn']])('does not send %p', (name, warning) => {
    const { vm } = mountForm()
    vm.packageName = name
    vm.sendTaskCheckPackage('CHECK_PACKAGE')
    expect(vm.showTaskDialog).toBe(false)
    expect(vm.validationPackageName).toBe(warning)
  })
})

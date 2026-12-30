import { shallowMount } from '@vue/test-utils'
import { createStore } from 'vuex'
import LdapLogin from './LdapLogin.vue'

jest.mock('@/services/Task/TaskService.js', () => ({
  taskService: {
    configurations: jest.fn(() => Promise.resolve({ response: { status: 200, data: { ldapServer: 'ldap.liderahenk.org', ldapRootDn: 'dc=liderahenk,dc=org', disableLocalUser: false } } })),
    updateDomain: jest.fn(() => Promise.resolve({ response: { status: 200 } }))
  }
}))

const agentDn = 'cn=pardus,ou=Agents,dc=liderahenk,dc=org'

const mountForm = (node) => shallowMount(LdapLogin, {
  props: { pluginTask: { plugin: { name: 'ldap-login' } } },
  global: {
    plugins: [createStore({ getters: { selectedLiderNode: () => node } })],
    mocks: { $t: (key) => key, $toast: { add: jest.fn() } },
    stubs: ['base-plugin', 'Button', 'RadioButton', 'Fieldset']
  }
})

describe('LdapLogin.vue', () => {
  it('lets the agent use its own password for OpenLDAP', () => {
    // LDAP keeps only a digest of the agent password (ZA-26122214001); ahenk reads its own from ahenk.conf
    const { vm } = mountForm({ type: 'AHENK', attributes: { entryDN: agentDn, userPassword: '{SSHA}c2VjcmV0LWRpZ2VzdA==' } })
    vm.selectedSetting = vm.categories.find((category) => category.key === 'OpenLDAP')
    vm.sendTaskLoginSettings()
    expect(vm.task.commandId).toBe('EXECUTE_LDAP_LOGIN')
    expect(vm.task.parameterMap['admin-dn']).toBe(agentDn)
    expect(vm.task.parameterMap['admin-password']).toBeNull()
    expect(JSON.stringify(vm.task.parameterMap)).not.toContain('SSHA')
  })
})

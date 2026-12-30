import { shallowMount } from '@vue/test-utils'
import Login from './Login.vue'

const WARNING = 'login.insecure_connection'

const mountLogin = (location, dispatch = jest.fn(() => new Promise(() => {}))) => {
  const wrapper = shallowMount(Login, {
    global: {
      mocks: { $t: (key) => key, $store: { dispatch }, $router: { push: jest.fn() }, $toast: { add: jest.fn() } },
      stubs: { Toast: true, InputText: true, Button: true, ProgressSpinner: true, Dialog: true,
        // the warning text is in the slot
        InlineMessage: { template: '<div class="inline-message"><slot /></div>' } }
    }
  })
  wrapper.vm.pageLocation = location
  return wrapper
}

describe('Login.vue', () => {
  it('warns that a plain connection carries the password readable', async () => {
    const wrapper = mountLogin({ protocol: 'http:', hostname: '10.0.0.5' })
    await wrapper.vm.$nextTick()
    expect(wrapper.html()).toContain(WARNING)
  })

  it.each([[{ protocol: 'https:', hostname: '10.0.0.5' }], [{ protocol: 'http:', hostname: 'localhost' }]])(
    'does not warn on %p', async (location) => {
      const wrapper = mountLogin(location)
      await wrapper.vm.$nextTick()
      expect(wrapper.html()).not.toContain(WARNING)
    })

  it('still signs in over a plain connection', async () => {
    const dispatch = jest.fn(() => new Promise(() => {}))
    const wrapper = mountLogin({ protocol: 'http:', hostname: '10.0.0.5' }, dispatch)
    Object.assign(wrapper.vm, { username: 'lider-admin', password: 'parola' })
    wrapper.vm.login()
    expect(dispatch).toHaveBeenCalledWith('login', { username: 'lider-admin', password: 'parola' })
  })
})

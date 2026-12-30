import { shallowMount } from '@vue/test-utils'
import axios from 'axios'
import AccountInforForm from './AccountInforForm.vue'

jest.mock('axios')

const mountForm = () => {
  const dispatch = jest.fn(() => Promise.resolve())
  const wrapper = shallowMount(AccountInforForm, {
    props: { user: { uid: 'user1', distinguishedName: 'uid=user1', attributes: {} } },
    global: {
      mocks: { $t: (key) => key, $toast: { add: jest.fn() }, $store: { dispatch } },
      stubs: {
        InputText: true, Button: true, Dialog: true, Password: true,
        PasswordComponent: { template: '<div/>', methods: { setPasswordForm() {} } }
      }
    }
  })
  wrapper.vm.oldPassword = 'old'
  wrapper.vm.newPassword = 'NewPass.123'
  return { vm: wrapper.vm, dispatch }
}

describe('AccountInforForm.vue', () => {
  beforeEach(() => jest.clearAllMocks())

  it('sends the current password to the server and logs out', async () => {
    axios.post.mockResolvedValueOnce({ data: true })
    const { vm, dispatch } = mountForm()
    await vm.changePassword()
    expect(axios.post.mock.calls).toEqual([['/api/lider-console/update-password',
      { distinguishedName: 'uid=user1', currentPassword: 'old', userPassword: 'NewPass.123' }]])
    expect(dispatch).toHaveBeenCalledWith('logout')
  })

  it('tells when the server refuses the current password', async () => {
    axios.post.mockRejectedValueOnce({ response: { status: 403 } })
    const { vm, dispatch } = mountForm()
    await vm.changePassword()
    expect(vm.oldPasswordMessage).toBe('profile.account_security.your_old_password_is_wrong')
    expect(vm.validationOldPassword).toBe(true)
    expect(dispatch).not.toHaveBeenCalled()
  })
})

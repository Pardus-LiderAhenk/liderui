import { shallowMount } from '@vue/test-utils'
import UserInfoForm from './UserInfoForm.vue'
import { profileService } from '../../../services/Profile/ProfileService.js'

jest.mock('../../../services/Profile/ProfileService.js', () => ({
  profileService: { updateProfile: jest.fn(() => Promise.resolve({ response: { status: 200 } })) }
}))

const mountForm = async () => {
  const wrapper = shallowMount(UserInfoForm, {
    props: { user: null },
    global: {
      mocks: { $t: (key) => key, $toast: { add: jest.fn() } },
      stubs: ['InputText', 'InputMask', 'Textarea', 'Button', 'Dialog', 'Password']
    }
  })
  await wrapper.setProps({ user: { uid: 'user1', cn: 'User', distinguishedName: 'uid=user1', attributes: { mail: 'user1@example.com' } } })
  wrapper.vm.openDialog()
  return wrapper
}

const sent = () => profileService.updateProfile.mock.calls[0][0]

describe('UserInfoForm.vue', () => {
  beforeEach(() => jest.clearAllMocks())

  it('saves without a password when the mail is the same', async () => {
    const { vm } = await mountForm()
    vm.cn = 'New'
    await vm.updateProfile()
    expect(sent().cn).toBe('New')
    expect(sent()).not.toHaveProperty('currentPassword')
    expect(vm.showDialog).toBe(false)
  })

  it('asks the current password before it sends a new mail', async () => {
    const { vm } = await mountForm()
    vm.mail = 'new@example.com'
    await vm.updateProfile()
    expect(profileService.updateProfile).not.toHaveBeenCalled()
    expect(vm.currentPasswordMessage).toBe('profile.account_security.please_write_your_old_password')
  })

  it('sends the current password with a new mail and forgets it', async () => {
    const { vm } = await mountForm()
    vm.mail = 'new@example.com'
    vm.currentPassword = 'secret'
    await vm.updateProfile()
    expect(sent()).toMatchObject({ mail: 'new@example.com', currentPassword: 'secret' })
    expect(vm.currentPassword).toBe(null)
    expect(vm.mailChanged).toBe(false)
  })

  it('keeps the dialog open when the server refuses the password', async () => {
    profileService.updateProfile.mockResolvedValueOnce({ error: { response: { status: 403 } } })
    const { vm } = await mountForm()
    vm.mail = 'new@example.com'
    vm.currentPassword = 'wrong'
    await vm.updateProfile()
    expect(vm.currentPasswordMessage).toBe('profile.account_security.your_old_password_is_wrong')
    expect(vm.showDialog).toBe(true)
    expect(vm.mailChanged).toBe(true)
  })
})

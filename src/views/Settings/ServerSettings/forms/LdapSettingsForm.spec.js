import { shallowMount, mount } from '@vue/test-utils'
import Textarea from 'primevue/textarea'
import InlineMessage from 'primevue/inlinemessage'
import LdapSettingsForm from './LdapSettingsForm.vue'
import { serverSettingService } from '../../../../services/Settings/ServerSettingsService.js'

jest.mock('../../../../services/Settings/ServerSettingsService.js', () => ({
  serverSettingService: {
    updateLdap: jest.fn(() => Promise.resolve({ response: { status: 200 } })),
    checkADConnection: jest.fn(() => Promise.resolve({ response: { status: 200 } }))
  }
}))

const AD_CA = '-----BEGIN CERTIFICATE-----\nMIIB\n-----END CERTIFICATE-----\n'

const settings = (overrides) => Object.assign({
  ldapServer: '192.0.2.40', ldapPort: '389', adIpAddress: '192.0.2.35', adPort: '636',
  adDomainName: 'kurum.example', adAdminUserName: 'Administrator', adAdminUserFullDN: 'CN=Administrator,CN=Users,DC=kurum,DC=example',
  adHostName: 'dc1.kurum.example', adUseSSL: true, adUseTLS: false, adAllowSelfSignedCert: false, adCaCertificate: AD_CA
}, overrides)

const mountForm = async (values) => {
  const wrapper = shallowMount(LdapSettingsForm, {
    props: { serverSettings: null },
    global: {
      mocks: { $t: (key) => key, $toast: { add: jest.fn() } },
      directives: { tooltip: {} },
      stubs: ['InputText', 'Dropdown', 'Button', 'Dialog', 'Textarea', 'OverlayPanel', 'Checkbox', 'SettingsPasswordComponet', 'InlineMessage', 'Message']
    }
  })
  await wrapper.setProps({ serverSettings: settings(values) })
  return wrapper
}

const sent = (mock) => Object.fromEntries(mock.mock.calls[mock.mock.calls.length - 1][0].entries())

describe('LdapSettingsForm.vue, TLS of the AD connection', () => {
  beforeEach(() => jest.clearAllMocks())

  it('shows and saves the CA of AD', async () => {
    const { vm } = await mountForm()
    expect(vm.adCaCertificate).toBe(AD_CA)
    await vm.submitForm()
    expect(sent(serverSettingService.updateLdap).adCaCertificate).toBe(AD_CA)
  })

  it('saves an emptied CA as empty, not as the text null', async () => {
    const { vm } = await mountForm({ adCaCertificate: null })
    await vm.submitForm()
    expect(sent(serverSettingService.updateLdap).adCaCertificate).toBe('')
  })

  it('saves without the AD password, not with the text null, when it is not typed again', async () => {
    const { vm } = await mountForm({ adAdminPassword: null })
    await vm.submitForm()
    expect(sent(serverSettingService.updateLdap).adAdminPassword).toBe('')
  })

  it('saves a typed AD password as it is', async () => {
    const { vm } = await mountForm({ adAdminPassword: null })
    vm.adAdminPassword = 'Yeni-parola2'
    await vm.submitForm()
    expect(sent(serverSettingService.updateLdap).adAdminPassword).toBe('Yeni-parola2')
  })

  it('tells when the CA of AD is refused', async () => {
    serverSettingService.updateLdap.mockImplementationOnce(() => Promise.resolve({ error: { response: { status: 400 } } }))
    const { vm } = await mountForm()
    await vm.submitForm()
    expect(vm.$toast.add).toHaveBeenCalledWith(expect.objectContaining({
      severity: 'error', detail: 'settings.server_settings.directory_server_settings.ad_ca_invalid' }))
  })

  it('checks the connection with the TLS settings of the form', async () => {
    const { vm } = await mountForm()
    vm.adAdminPassword = 'deneme'
    await vm.checkADConnection()
    const data = sent(serverSettingService.checkADConnection)
    expect(data.adUseSSL).toBe('true')
    expect(data.adUseTLS).toBe('false')
    expect(data.adAllowSelfSignedCert).toBe('false')
    expect(data.adHostName).toBe('dc1.kurum.example')
    expect(data.adCaCertificate).toBe(AD_CA)
  })

  it('warns when AD is reached without encryption', async () => {
    const { vm } = await mountForm({ adUseSSL: false, adUseTLS: false })
    expect(vm.adPlainWarning).toBe(true)
    expect(vm.adUnverifiedWarning).toBe(false)
  })

  it('warns when the certificate of AD is not verified', async () => {
    const { vm } = await mountForm({ adAllowSelfSignedCert: true, adCaCertificate: '' })
    expect(vm.adUnverifiedWarning).toBe(true)
    expect(vm.adPlainWarning).toBe(false)
  })

  it('does not warn when AD is reached over TLS verified with its CA', async () => {
    const { vm } = await mountForm({ adAllowSelfSignedCert: true })
    expect(vm.adUnverifiedWarning).toBe(false)
    expect(vm.adPlainWarning).toBe(false)
  })

  it('renders the CA field and the warnings in the page', async () => {
    const wrapper = mount(LdapSettingsForm, {
      props: { serverSettings: null },
      global: {
        components: { Textarea, InlineMessage },
        mocks: { $t: (key) => key, $toast: { add: jest.fn() } },
        directives: { tooltip: {} },
        stubs: ['InputText', 'Dropdown', 'Button', 'Dialog', 'OverlayPanel', 'Checkbox', 'SettingsPasswordComponet']
      }
    })
    await wrapper.setProps({ serverSettings: settings({ adUseSSL: false, adUseTLS: false }) })
    expect(wrapper.find('textarea#adCaCertificate').element.value).toBe(AD_CA)
    expect(wrapper.text()).toContain('settings.server_settings.directory_server_settings.ad_plain_warning')
    expect(wrapper.text()).not.toContain('ad_unverified_warning')

    await wrapper.find('textarea#adCaCertificate').setValue('')
    wrapper.vm.adUseSSL = true
    wrapper.vm.adAllowSelfSignedCert = true
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('settings.server_settings.directory_server_settings.ad_unverified_warning')
    expect(wrapper.text()).not.toContain('ad_plain_warning')
  })
})

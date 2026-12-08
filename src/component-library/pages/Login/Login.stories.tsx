import { Meta, StoryFn } from 'storybook/nextjs';
import { Login } from './Login';
import { AuthType, OIDCProvider, Role, VO } from '@/lib/core/entity/auth-models';

const meta: Meta<typeof Login> = {
    title: 'Components/Pages/Login',
    component: Login,
    parameters: {
        layout: 'centered',
    },
};

export default meta;

const Template: StoryFn<typeof Login> = args => <Login {...args} />;

const cernOIDCProvider: OIDCProvider = {
    name: 'CERN',
    url: 'https://login.cern.ch/adfs/oauth2/authorize',
    clientId: '1234567890',
    clientSecret: '1234567890',
    authorizationUrl: 'https://login.cern.ch/adfs/oauth2/authorize',
    tokenUrl: 'https://login.cern.ch/adfs/oauth2/token',
    refreshTokenUrl: 'https://login.cern.ch/adfs/oauth2/token',
    redirectUrl: 'https://login.cern.ch/adfs/oauth2/authorize',
};

const googleOIDCProvider: OIDCProvider = {
    name: 'Google',
    url: 'https://accounts.google.com/o/oauth2/v2/auth',
    clientId: '1234567890',
    clientSecret: '1234567890',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    redirectUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
};

const voAtlas: VO = {
    name: 'ATLAS',
    shortName: 'atl',
    logoUrl: 'https://atlas.cern/wp-content/uploads/2019/07/ATLAS-Logo-1.png',
    oidcEnabled: true,
    oidcProviders: [cernOIDCProvider],
};

const voCMS: VO = {
    name: 'CMS',
    shortName: 'cms',
    logoUrl: 'https://cms.cern/wp-content/uploads/2019/07/CMS-Logo-1.png',
    oidcEnabled: true,
    oidcProviders: [cernOIDCProvider, googleOIDCProvider],
};

export const LoginPage = Template.bind({});
LoginPage.args = {
    loginViewModel: {
        status: 'success',
        userpassEnabled: true,
        x509Enabled: true,
        oidcEnabled: true,
        oidcProviders: [cernOIDCProvider],
        multiVOEnabled: true,
        voList: [voAtlas, voCMS],
        isLoggedIn: false,
        accountsAvailable: undefined,
        accountActive: undefined,
        rucioAuthHost: 'https://rucio.cern.ch',
    },
    authViewModel: {
        status: 'error',
        message: 'Invalid Login Credentials',
        rucioIdentity: '',
        rucioAccount: '',
        rucioMultiAccount: '',
        rucioAuthToken: '',
        rucioAuthType: AuthType.USERPASS,
        rucioAuthTokenExpires: '',
        role: Role.USER,
    },
};

export const LoginPageWithoutX509AndUserpass = Template.bind({});
LoginPageWithoutX509AndUserpass.args = {
    loginViewModel: {
        statua: 'success',
        userpassEnabled: false,
        x509Enabled: false,
        oidcEnabled: true,
        oidcProviders: [cernOIDCProvider],
        multiVOEnabled: true,
        voList: [voAtlas, voCMS],
        isLoggedIn: false,
        accountsAvailable: undefined,
        accountActive: undefined,
        rucioAuthHost: 'https://rucio.cern.ch',
    },
    authViewModel: {
        status: 'error',
        message: 'Invalid Login Credentials',
        rucioIdentity: '',
        rucioAccount: '',
        rucioMultiAccount: '',
        rucioAuthToken: '',
        rucioAuthType: AuthType.USERPASS,
        rucioAuthTokenExpires: '',
        role: Role.USER,
    },
};

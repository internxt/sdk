import { ApiSecurity, ApiUrl, AppDetails } from '../shared';
import { basicHeaders, headersWithToken } from '../shared/headers';
import { HttpClient } from '../shared/http/client';
import { HttpClientOptions } from '../shared/http/types';
import { TeamsSettings } from '../shared/types/teams';
import { UserSettings } from '../shared/types/userSettings';
import {
  ChangePasswordWithLinkPayload,
  CompleteAccountSetupPayload,
  CryptoProvider,
  Keys,
  LoginDetails,
  PrivateKeys,
  RecoveryKeys,
  RegisterDetails,
  RegisterPreCreatedUser,
  RegisterPreCreatedUserResponse,
  RegisterResponse,
  SecurityDetails,
  Token,
  TwoFactorAuthQR,
} from './types';
import { paths } from '../schema';

export * from './types';

export class Auth {
  private readonly client: HttpClient;
  private readonly appDetails: AppDetails;
  private readonly apiSecurity?: ApiSecurity;
  private readonly apiUrl: string;

  public static client(apiUrl: ApiUrl, appDetails: AppDetails, apiSecurity?: ApiSecurity, options?: HttpClientOptions) {
    return new Auth(apiUrl, appDetails, apiSecurity, options);
  }

  private constructor(apiUrl: ApiUrl, appDetails: AppDetails, apiSecurity?: ApiSecurity, options?: HttpClientOptions) {
    this.client = HttpClient.create(apiUrl, apiSecurity?.unauthorizedCallback, apiSecurity?.retryOptions, options);
    this.appDetails = appDetails;
    this.apiSecurity = apiSecurity;
    this.apiUrl = apiUrl;
  }

  /**
   * Tries to register a new user
   * @param registerDetails
   */
  public register(registerDetails: RegisterDetails): Promise<RegisterResponse> {
    return this.client.post(
      '/users',
      {
        name: registerDetails.name,
        captcha: registerDetails.captcha,
        lastname: registerDetails.lastname,
        email: registerDetails.email,
        password: registerDetails.password,
        mnemonic: registerDetails.mnemonic,
        salt: registerDetails.salt,
        keys: {
          ecc: {
            publicKey: registerDetails.keys.ecc.publicKey,
            privateKey: registerDetails.keys.ecc.privateKeyEncrypted,
          },
          kyber: {
            publicKey: registerDetails.keys.kyber.publicKey,
            privateKey: registerDetails.keys.kyber.privateKeyEncrypted,
          },
        },
        referral: registerDetails.referral,
        referrer: registerDetails.referrer,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Tries to register a new user without sending keys
   * @param registerDetails
   */
  public registerWithoutKeys(registerDetails: Omit<RegisterDetails, 'keys'>): Promise<RegisterResponse> {
    const body = {
      name: registerDetails.name,
      captcha: registerDetails.captcha,
      lastname: registerDetails.lastname,
      email: registerDetails.email,
      password: registerDetails.password,
      mnemonic: registerDetails.mnemonic,
      salt: registerDetails.salt,
      referral: registerDetails.referral,
      referrer: registerDetails.referrer,
    };
    return this.client.post('/users', body, this.basicHeaders());
  }

  /**
   * Registers a precreated user
   * @param registerDetails
   * @returns {Promise<RegisterPreCreatedUserResponse>} Returns sign in token, user data and uuid.
   */
  public registerPreCreatedUser(registerDetails: RegisterPreCreatedUser): Promise<RegisterPreCreatedUserResponse> {
    return this.client.post(
      'users/pre-created-users/register',
      {
        name: registerDetails.name,
        captcha: registerDetails.captcha,
        lastname: registerDetails.lastname,
        email: registerDetails.email,
        password: registerDetails.password,
        mnemonic: registerDetails.mnemonic,
        salt: registerDetails.salt,
        keys: {
          ecc: {
            publicKey: registerDetails.keys.ecc.publicKey,
            privateKey: registerDetails.keys.ecc.privateKeyEncrypted,
          },
          kyber: {
            publicKey: registerDetails.keys.kyber.publicKey,
            privateKey: registerDetails.keys.kyber.privateKeyEncrypted,
          },
        },
        referral: registerDetails.referral,
        referrer: registerDetails.referrer,
        invitationId: registerDetails.invitationId,
        token: registerDetails.token,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Registers a precreated user without sending keys
   * @param registerDetails
   * @returns {Promise<RegisterPreCreatedUserResponse>} Returns sign in token, user data and uuid.
   */
  public registerPreCreatedUserWithoutKeys(
    registerDetails: RegisterPreCreatedUser,
  ): Promise<RegisterPreCreatedUserResponse> {
    return this.client.post(
      'users/pre-created-users/register',
      {
        name: registerDetails.name,
        captcha: registerDetails.captcha,
        lastname: registerDetails.lastname,
        email: registerDetails.email,
        password: registerDetails.password,
        mnemonic: registerDetails.mnemonic,
        salt: registerDetails.salt,
        referral: registerDetails.referral,
        referrer: registerDetails.referrer,
        invitationId: registerDetails.invitationId,
        token: registerDetails.token,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Completes the setup of an account that was created after a payment, setting its password and keys.
   * The client must be created with the captcha token in the `x-internxt-captcha` custom header.
   * @param setupDetails - The setup token received by email and the user's encrypted credentials and keys
   * @returns {Promise<RegisterResponse>} Returns sign in token, user data and uuid.
   */
  public completeAccountSetup(setupDetails: CompleteAccountSetupPayload): Promise<RegisterResponse> {
    return this.client.post(
      'users/pre-created-users/complete-setup',
      {
        token: setupDetails.token,
        name: setupDetails.name,
        lastname: setupDetails.lastname,
        password: setupDetails.password,
        mnemonic: setupDetails.mnemonic,
        salt: setupDetails.salt,
        keys: {
          ecc: {
            publicKey: setupDetails.keys.ecc.publicKey,
            privateKey: setupDetails.keys.ecc.privateKeyEncrypted,
          },
          kyber: {
            publicKey: setupDetails.keys.kyber.publicKey,
            privateKey: setupDetails.keys.kyber.privateKeyEncrypted,
          },
        },
        referrer: setupDetails.referrer,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Requests a new email to complete the setup of an account that was created after a payment.
   * The client must be created with the captcha token in the `x-internxt-captcha` custom header.
   *
   * @param {string} email - The email address associated with the account.
   * @returns {Promise<void>} - Resolves whether or not the email has a pending setup.
   */
  public resendAccountSetupEmail(email: string): Promise<void> {
    return this.client.post('users/pre-created-users/setup-email', { email }, this.basicHeaders());
  }

  /**
   * Requests account unblock email
   *
   * @param {string} email - The email address associated with the account.
   * @returns {Promise<void>} - Resolves when the email is sent.
   */
  public requestUnblockAccount(email: string): Promise<void> {
    return this.client.post(
      'users/unblock-account',
      {
        email,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Unblocks account with token
   *
   * @param {string} token - The token received via email to verify and unblock the account.
   * @returns {Promise<void>} - Resolves successfuly when account is unblocked
   */
  public unblockAccount(token: string): Promise<void> {
    return this.client.put('users/unblock-account', { token }, this.basicHeaders());
  }

  /**
   * Tries to log in a user given its login details
   * @param details
   * @param cryptoProvider
   * @param knownSecurityDetails Skips the internal `/auth/login` call if the caller already has it
   */
  public async login(
    details: LoginDetails,
    cryptoProvider: CryptoProvider,
    knownSecurityDetails?: SecurityDetails,
  ): Promise<{
    token: Token;
    newToken: Token;
    user: UserSettings;
    userTeam: TeamsSettings | null;
  }> {
    const securityDetails = knownSecurityDetails ?? (await this.securityDetails(details.email));
    const encryptedSalt = securityDetails.encryptedSalt;
    const encryptedPasswordHash = cryptoProvider.encryptPasswordHash(details.password, encryptedSalt);
    const keys = await cryptoProvider.generateKeys(details.password);

    return this.client.post<{
      token: Token;
      newToken: Token;
      user: UserSettings;
      userTeam: TeamsSettings | null;
    }>(
      '/auth/login/access',
      {
        email: details.email,
        password: encryptedPasswordHash,
        tfa: details.tfaCode,
        keys: {
          ecc: {
            publicKey: keys.ecc.publicKey,
            privateKey: keys.ecc.privateKeyEncrypted,
          },
          kyber: {
            publicKey: keys.kyber.publicKey,
            privateKey: keys.kyber.privateKeyEncrypted,
          },
        },
      },
      this.basicHeaders(),
    );
  }

  /**
   * Tries to log in a user given its cli login details
   * @param details
   * @param cryptoProvider
   */
  public async loginAccess(
    details: LoginDetails,
    cryptoProvider: CryptoProvider,
  ): Promise<paths['/auth/cli/login/access']['post']['responses']['200']['content']['application/json']> {
    const securityDetails = await this.securityDetails(details.email);
    const encryptedSalt = securityDetails.encryptedSalt;
    const encryptedPasswordHash = cryptoProvider.encryptPasswordHash(details.password, encryptedSalt);
    const keys = await cryptoProvider.generateKeys(details.password);

    return this.client.post(
      '/auth/cli/login/access',
      {
        email: details.email,
        password: encryptedPasswordHash,
        tfa: details.tfaCode,
        keys: {
          ecc: {
            publicKey: keys.ecc.publicKey,
            privateKey: keys.ecc.privateKeyEncrypted,
          },
          kyber: {
            publicKey: keys.kyber.publicKey,
            privateKey: keys.kyber.privateKeyEncrypted,
          },
        },
      },
      this.basicHeaders(),
    );
  }

  /**
   * Tries to log in a user given its login details without sending keys
   * @param details
   * @param cryptoProvider
   */
  public async loginWithoutKeys(
    details: LoginDetails,
    cryptoProvider: CryptoProvider,
  ): Promise<{
    token: Token;
    newToken: Token;
    user: UserSettings;
    userTeam: TeamsSettings | null;
  }> {
    const securityDetails = await this.securityDetails(details.email);
    const encryptedSalt = securityDetails.encryptedSalt;
    const encryptedPasswordHash = cryptoProvider.encryptPasswordHash(details.password, encryptedSalt);

    return this.client.post<{
      token: Token;
      newToken: Token;
      user: UserSettings;
      userTeam: TeamsSettings | null;
    }>(
      '/auth/login/access',
      {
        email: details.email,
        password: encryptedPasswordHash,
        tfa: details.tfaCode,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Updates the asymmetric keys
   * @param keys
   * @param token
   */
  public updateKeys(keys: Keys, token: Token) {
    return this.client.patch(
      '/user/keys',
      {
        ecc: {
          publicKey: keys.ecc.publicKey,
          privateKey: keys.ecc.privateKeyEncrypted,
        },
        kyber: {
          publicKey: keys.kyber.publicKey,
          privateKey: keys.kyber.privateKeyEncrypted,
        },
      },
      this.headersWithToken(token),
    );
  }

  /**
   * Returns general security details
   * @param email
   */
  public async securityDetails(email: string): Promise<SecurityDetails> {
    const data = await this.client.post<{
      sKey: string;
      tfa: boolean | null;
    }>(
      '/auth/login',
      {
        email: email,
      },
      this.basicHeaders(),
    );
    return {
      encryptedSalt: data.sKey,
      tfaEnabled: data.tfa === true,
    };
  }

  /**
   * Logout
   */
  public logout(token?: Token): Promise<void> {
    return this.client.get('/auth/logout', this.headersWithToken(token ?? <string>this.apiSecurity?.token));
  }

  /**
   * Generates a new TwoFactorAuth code
   */
  public generateTwoFactorAuthQR(token?: Token): Promise<TwoFactorAuthQR> {
    return this.client
      .get<{
        qr: string;
        code: string;
      }>('/auth/tfa', this.headersWithToken(token ?? <string>this.apiSecurity?.token))
      .then((data) => {
        return {
          qr: data.qr,
          backupKey: data.code,
        };
      });
  }

  /**
   * Disables TwoFactorAuthentication
   * @param pass
   * @param code
   */
  public disableTwoFactorAuth(pass: string, code: string, token?: Token): Promise<void> {
    return this.client.delete('/auth/tfa', this.headersWithToken(token ?? <string>this.apiSecurity?.token), {
      pass: pass,
      code: code,
    });
  }

  /**
   * Store TwoFactorAuthentication details
   * @param backupKey
   * @param code
   * @param pass the user's password, hashed and encrypted, as in disableTwoFactorAuth
   */
  public storeTwoFactorAuthKey(backupKey: string, code: string, pass: string, token?: Token): Promise<void> {
    return this.client.put(
      '/auth/tfa',
      {
        key: backupKey,
        code: code,
        pass: pass,
      },
      this.headersWithToken(token ?? <string>this.apiSecurity?.token),
    );
  }

  /**
   * @deprecated Use `sendUserDeactivationEmail` instead.
   * Sends request to send the email to delete the account
   * @param email
   */
  public sendDeactivationEmail(email: string): Promise<void> {
    return this.client.get(`/deactivate/${email}`, this.basicHeaders());
  }

  /**
   * Sends request to send the email to delete the account
   */
  public sendUserDeactivationEmail(token?: Token): Promise<void> {
    return this.client.post(
      '/users/deactivation/send',
      {},
      this.headersWithToken(token ?? <string>this.apiSecurity?.token),
    );
  }

  /**
   * @deprecated Use `confirmUserDeactivation` instead.
   * Confirms the account deactivation
   * @param token
   */
  public confirmDeactivation(token: string): Promise<void> {
    return this.client.get(`/confirmDeactivation/${token}`, this.basicHeaders());
  }

  /**
   * Confirms the account deactivation
   * @param token
   */
  public confirmUserDeactivation(deactivationToken: string, token?: string): Promise<void> {
    return this.client.post(
      '/users/deactivation/confirm',
      {
        token: deactivationToken,
      },
      this.headersWithToken(token ?? <string>this.apiSecurity?.token),
    );
  }

  /**
   * Check credentials
   * @param hashedPassword
   * @returns
   */

  public areCredentialsCorrect(hashedPassword: string, token?: Token): Promise<boolean> {
    const url = '/auth/are-credentials-correct';

    return this.client
      .getWithParams<boolean>(url, { hashedPassword }, this.headersWithToken(token ?? <string>this.apiSecurity?.token))
      .then((res) => {
        return res;
      })
      .catch((error) => {
        if (error.response?.status === 401) {
          return false;
        }
        throw new Error(`Request failed with status ${error.response?.status}: ${error.response?.data}`);
      });
  }

  /**
   * Send email to change password
   * @param email
   */
  public sendChangePasswordEmail(email: string): Promise<void> {
    return this.client.post(
      '/users/recover-account',
      {
        email: email,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Restore password with email link
   * @param token
   * @param password
   * @param salt
   * @param mnemonic
   * @param keys
   */
  public changePasswordWithLink(
    token: string | undefined,
    password: string,
    salt: string,
    mnemonic: string,
    keys?: PrivateKeys,
  ): Promise<void> {
    return this.client.put(
      `/users/recover-account?token=${token}&reset=false`,
      {
        password: password,
        salt: salt,
        mnemonic: mnemonic,
        privateKeys: keys,
      },
      this.basicHeaders(),
    );
  }

  /**
   * Restore password with email link
   * @param token
   * @param password
   * @param salt
   * @param mnemonic
   * @param keys
   */
  public changePasswordWithLinkV2(
    token: string | undefined,
    password: string,
    salt: string,
    mnemonic: string,
    keys?: RecoveryKeys,
  ): Promise<void> {
    return this.client.put(
      `/users/recover-account-v2?token=${token}&reset=false`,
      {
        password: password,
        salt: salt,
        mnemonic: mnemonic,
        privateKeys: keys?.private,
        publicKeys: keys?.public,
      },
      this.basicHeaders(),
    );
  }

  public legacyRecoverAccount({
    token,
    encryptedPassword,
    encryptedSalt,
    encryptedMnemonic,
    eccEncryptedMnemonic,
    kyberEncryptedMnemonic,
    keys,
  }: ChangePasswordWithLinkPayload): Promise<void> {
    const accountRecoverPayload = {
      token,
      password: encryptedPassword,
      salt: encryptedSalt,
      mnemonic: encryptedMnemonic,
      asymmetricEncryptedMnemonic: {
        ecc: eccEncryptedMnemonic,
        hybrid: kyberEncryptedMnemonic,
      },
      keys,
    };

    return this.client.put('/users/legacy-recover-account', accountRecoverPayload, this.basicHeaders());
  }

  /**
   * Reset account with token
   * @param token
   * @param password
   * @param salt
   * @param mnemonic
   */
  public resetAccountWithToken(
    token: string | undefined,
    password: string,
    salt: string,
    mnemonic: string,
  ): Promise<void> {
    return this.client.put(
      `/users/recover-account?token=${token}&reset=true`,
      {
        password: password,
        salt: salt,
        mnemonic: mnemonic,
      },
      this.basicHeaders(),
    );
  }

  private basicHeaders() {
    return basicHeaders({
      clientName: this.appDetails.clientName,
      clientVersion: this.appDetails.clientVersion,
      desktopToken: this.appDetails.desktopHeader,
      customHeaders: this.appDetails.customHeaders,
    });
  }

  private headersWithToken(token: Token) {
    return headersWithToken({
      clientName: this.appDetails.clientName,
      clientVersion: this.appDetails.clientVersion,
      token: token,
      workspaceToken: this.apiSecurity?.workspaceToken,
      desktopToken: this.appDetails.desktopHeader,
      customHeaders: this.appDetails.customHeaders,
    });
  }
}

import { beforeEach, describe, expect, it, vi } from 'vitest';
import { emptyRegisterDetails } from './registerDetails.mother';
import { basicHeaders, headersWithToken } from '../../src/shared/headers';
import { ApiSecurity, AppDetails } from '../../src/shared';
import { HttpClient } from '../../src/shared/http/client';
import {
  ACCOUNT_SETUP_PENDING_ERROR_CODE,
  AppError,
  Auth,
  CompleteAccountSetupPayload,
  CryptoProvider,
  isAccountSetupPendingError,
  Keys,
  LoginDetails,
  RegisterDetails,
  Token,
} from '../../src';
import { AxiosResponseError } from '../../src/shared/types/errors';
import { AxiosResponse } from 'axios';

describe('# auth service tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('-> client options', () => {
    it('when credentials are enabled, then requests are sent with credentials', () => {
      const auth = Auth.client('url', { clientName: 'c-name', clientVersion: '0.1' }, undefined, {
        withCredentials: true,
      });

      expect(getAxiosDefaults(auth).withCredentials).toBe(true);
    });

    it('when no options are given, then requests are sent without credentials', () => {
      const auth = Auth.client('url', { clientName: 'c-name', clientVersion: '0.1' });

      expect(getAxiosDefaults(auth).withCredentials).toBe(false);
    });
  });

  describe('-> register use case', () => {
    it('Should have all the correct params on call', async () => {
      // Arrange
      const registerDetails: RegisterDetails = emptyRegisterDetails();
      registerDetails.name = '1';
      registerDetails.lastname = '2';
      registerDetails.email = '3';
      registerDetails.password = '4';
      registerDetails.mnemonic = '5';
      registerDetails.salt = '6';
      registerDetails.keys.ecc.privateKeyEncrypted = '7';
      registerDetails.keys.ecc.publicKey = '8';
      registerDetails.keys.kyber.privateKeyEncrypted = '9';
      registerDetails.keys.kyber.publicKey = '10';
      registerDetails.captcha = '11';

      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();

      // Act
      await client.register(registerDetails);

      // Assert
      expect(postCall).toHaveBeenCalledWith(
        '/users',
        {
          name: registerDetails.name,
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
          captcha: registerDetails.captcha,
        },
        headers,
      );
    });

    it('Should resolve valid on valid response', async () => {
      // Arrange
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        valid: true,
      });
      const { client } = clientAndHeaders();
      const registerDetails: RegisterDetails = emptyRegisterDetails();

      // Act
      const body = await client.register(registerDetails);

      // Assert
      expect(body).toEqual({
        valid: true,
      });
    });
  });

  describe('-> registerWithoutKeys use case', () => {
    it('Should have all the correct params on call without including keys', async () => {
      // Arrange
      const registerDetails: RegisterDetails = emptyRegisterDetails();
      registerDetails.name = '1';
      registerDetails.lastname = '2';
      registerDetails.email = '3';
      registerDetails.password = '4';
      registerDetails.mnemonic = '5';
      registerDetails.salt = '6';
      registerDetails.keys.ecc.privateKeyEncrypted = '7';
      registerDetails.keys.ecc.publicKey = '8';
      registerDetails.keys.kyber.privateKeyEncrypted = '9';
      registerDetails.keys.kyber.publicKey = '10';
      registerDetails.captcha = '11';

      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();

      // Act
      await client.registerWithoutKeys(registerDetails);

      // Assert
      expect(postCall).toHaveBeenCalledWith(
        '/users',
        {
          name: registerDetails.name,
          lastname: registerDetails.lastname,
          email: registerDetails.email,
          password: registerDetails.password,
          mnemonic: registerDetails.mnemonic,
          salt: registerDetails.salt,
          referral: registerDetails.referral,
          referrer: registerDetails.referrer,
          captcha: registerDetails.captcha,
        },
        headers,
      );
    });

    it('Should resolve valid on valid response', async () => {
      // Arrange
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        valid: true,
      });
      const { client } = clientAndHeaders();
      const registerDetails: RegisterDetails = emptyRegisterDetails();

      // Act
      const body = await client.registerWithoutKeys(registerDetails);

      // Assert
      expect(body).toEqual({
        valid: true,
      });
    });
  });

  describe('-> pre-register use case', () => {
    it('Should have all the correct params on call', async () => {
      // Arrange
      const registerDetails: RegisterDetails = emptyRegisterDetails();
      registerDetails.name = '1';
      registerDetails.lastname = '2';
      registerDetails.email = '3';
      registerDetails.password = '4';
      registerDetails.mnemonic = '5';
      registerDetails.salt = '6';
      registerDetails.keys.ecc.privateKeyEncrypted = '7';
      registerDetails.keys.ecc.publicKey = '8';
      registerDetails.keys.kyber.privateKeyEncrypted = '9';
      registerDetails.keys.kyber.publicKey = '10';
      registerDetails.captcha = '11';

      const mockInvitatioId = 'invitationId';
      const invitationEmailToken = 'invitation-email-token';

      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();

      // Act
      await client.registerPreCreatedUser({
        ...registerDetails,
        invitationId: mockInvitatioId,
        token: invitationEmailToken,
      });

      // Assert
      expect(postCall).toHaveBeenCalledWith(
        'users/pre-created-users/register',
        {
          name: registerDetails.name,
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
          captcha: registerDetails.captcha,
          invitationId: mockInvitatioId,
          token: invitationEmailToken,
        },
        headers,
      );
    });

    it('Should resolve valid on valid response', async () => {
      // Arrange
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        valid: true,
      });
      const { client } = clientAndHeaders();
      const registerDetails: RegisterDetails = emptyRegisterDetails();

      // Act
      const body = await client.register(registerDetails);

      // Assert
      expect(body).toEqual({
        valid: true,
      });
    });
  });

  describe('-> registerPreCreatedUserWithoutKeys use case', () => {
    it('Should have all the correct params on call without including keys', async () => {
      // Arrange
      const registerDetails: RegisterDetails = emptyRegisterDetails();
      registerDetails.name = '1';
      registerDetails.lastname = '2';
      registerDetails.email = '3';
      registerDetails.password = '4';
      registerDetails.mnemonic = '5';
      registerDetails.salt = '6';
      registerDetails.keys.ecc.privateKeyEncrypted = '7';
      registerDetails.keys.ecc.publicKey = '8';
      registerDetails.keys.kyber.privateKeyEncrypted = '9';
      registerDetails.keys.kyber.publicKey = '10';
      registerDetails.captcha = '11';

      const mockInvitatioId = 'invitationId';
      const invitationEmailToken = 'invitation-email-token';

      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();

      // Act
      await client.registerPreCreatedUserWithoutKeys({
        ...registerDetails,
        invitationId: mockInvitatioId,
        token: invitationEmailToken,
      });

      // Assert
      expect(postCall).toHaveBeenCalledWith(
        'users/pre-created-users/register',
        {
          name: registerDetails.name,
          lastname: registerDetails.lastname,
          email: registerDetails.email,
          password: registerDetails.password,
          mnemonic: registerDetails.mnemonic,
          salt: registerDetails.salt,
          referral: registerDetails.referral,
          referrer: registerDetails.referrer,
          captcha: registerDetails.captcha,
          invitationId: mockInvitatioId,
          token: invitationEmailToken,
        },
        headers,
      );
    });

    it('Should resolve valid on valid response', async () => {
      // Arrange
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        valid: true,
      });
      const { client } = clientAndHeaders();
      const registerDetails: RegisterDetails = emptyRegisterDetails();
      const mockInvitatioId = 'invitationId';

      // Act
      const body = await client.registerPreCreatedUserWithoutKeys({
        ...registerDetails,
        invitationId: mockInvitatioId,
      });

      // Assert
      expect(body).toEqual({
        valid: true,
      });
    });
  });

  describe('-> login use case', () => {
    it('Should bubble up the error on first call failure', async () => {
      // Arrange
      const error = new Error('Network error');
      vi.spyOn(HttpClient.prototype, 'post').mockRejectedValue(error);
      const { client } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: '',
        password: '',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: () => '',
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
            kyber: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
          };
          return Promise.resolve(keys);
        },
      };

      // Act
      const call = client.login(loginDetails, cryptoProvider);

      // Assert
      await expect(call).rejects.toEqual(error);
    });

    it('Should bubble up the error on second call failure', async () => {
      // Arrange
      const error = new Error('Network error');
      const { client } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: '',
        password: '',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: () => '',
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
            kyber: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
          };
          return Promise.resolve(keys);
        },
      };
      const postStub = vi.spyOn(HttpClient.prototype, 'post');
      postStub
        .mockResolvedValueOnce({
          sKey: 'encrypted_salt',
        })
        .mockRejectedValueOnce(error);

      // Act
      const call = client.login(loginDetails, cryptoProvider);

      // Assert
      await expect(call).rejects.toEqual(error);
    });

    it('Should call access with correct parameters', async () => {
      // Arrange
      const { client, headers } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: 'my_email',
        password: 'password',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: (password, encryptedSalt) => password + '-' + encryptedSalt,
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: 'pub',
              privateKeyEncrypted: 'priv',
            },
            kyber: {
              publicKey: 'pubKyber',
              privateKeyEncrypted: 'privKyber',
            },
          };
          return Promise.resolve(keys);
        },
      };
      const postStub = vi.spyOn(HttpClient.prototype, 'post');
      postStub
        .mockResolvedValueOnce({
          sKey: 'encrypted_salt',
        })
        .mockResolvedValueOnce({
          user: {},
        });

      // Act
      await client.login(loginDetails, cryptoProvider);

      // Assert
      expect(postStub).toHaveBeenCalledTimes(2);
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login',
        {
          email: loginDetails.email,
        },
        headers,
      );
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login/access',
        {
          email: loginDetails.email,
          password: 'password-encrypted_salt',
          tfa: loginDetails.tfaCode,
          keys: {
            ecc: {
              publicKey: 'pub',
              privateKey: 'priv',
            },
            kyber: {
              publicKey: 'pubKyber',
              privateKey: 'privKyber',
            },
          },
        },
        headers,
      );
    });

    it('Should skip the securityDetails call when knownSecurityDetails is provided', async () => {
      // Arrange
      const { client, headers } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: 'my_email',
        password: 'password',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: (password, encryptedSalt) => password + '-' + encryptedSalt,
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: 'pub',
              privateKeyEncrypted: 'priv',
            },
            kyber: {
              publicKey: 'pubKyber',
              privateKeyEncrypted: 'privKyber',
            },
          };
          return Promise.resolve(keys);
        },
      };
      const postStub = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValueOnce({
        user: {},
      });

      // Act
      await client.login(loginDetails, cryptoProvider, {
        encryptedSalt: 'known_encrypted_salt',
        tfaEnabled: false,
      });

      // Assert
      expect(postStub).toHaveBeenCalledTimes(1);
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login/access',
        {
          email: loginDetails.email,
          password: 'password-known_encrypted_salt',
          tfa: loginDetails.tfaCode,
          keys: {
            ecc: {
              publicKey: 'pub',
              privateKey: 'priv',
            },
            kyber: {
              publicKey: 'pubKyber',
              privateKey: 'privKyber',
            },
          },
        },
        headers,
      );
    });
  });

  describe('-> loginWithoutKeys use case', () => {
    it('Should call access with correct parameters without keys', async () => {
      // Arrange
      const { client, headers } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: 'my_email',
        password: 'password',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: (password, encryptedSalt) => password + '-' + encryptedSalt,
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: 'pub',
              privateKeyEncrypted: 'priv',
            },
            kyber: {
              publicKey: 'pubKyber',
              privateKeyEncrypted: 'privKyber',
            },
          };
          return Promise.resolve(keys);
        },
      };
      const postStub = vi.spyOn(HttpClient.prototype, 'post');
      postStub
        .mockResolvedValueOnce({
          sKey: 'encrypted_salt',
        })
        .mockResolvedValueOnce({
          user: {},
        });

      // Act
      await client.loginWithoutKeys(loginDetails, cryptoProvider);

      // Assert
      expect(postStub).toHaveBeenCalledTimes(2);
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login',
        {
          email: loginDetails.email,
        },
        headers,
      );
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login/access',
        {
          email: loginDetails.email,
          password: 'password-encrypted_salt',
          tfa: loginDetails.tfaCode,
        },
        headers,
      );
    });

    it('Should bubble up the error on first call failure', async () => {
      // Arrange
      const error = new Error('Network error');
      vi.spyOn(HttpClient.prototype, 'post').mockRejectedValue(error);
      const { client } = clientAndHeaders();
      const loginDetails: LoginDetails = {
        email: '',
        password: '',
        tfaCode: undefined,
      };
      const cryptoProvider: CryptoProvider = {
        encryptPasswordHash: () => '',
        generateKeys: () => {
          const keys: Keys = {
            ecc: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
            kyber: {
              publicKey: '',
              privateKeyEncrypted: '',
            },
          };
          return Promise.resolve(keys);
        },
      };

      // Act
      const call = client.loginWithoutKeys(loginDetails, cryptoProvider);

      // Assert
      await expect(call).rejects.toEqual(error);
    });
  });

  describe('-> update keys use case', () => {
    it('Should have a header with the auth token', async () => {
      // Arrange
      const token: Token = 'my-secure-token';
      const { client, headers } = clientAndHeadersWithToken('', 'name', '0.1', token);
      const keys: Keys = {
        ecc: {
          publicKey: 'pub',
          privateKeyEncrypted: 'priv',
        },
        kyber: {
          publicKey: 'pubKyber',
          privateKeyEncrypted: 'privKyber',
        },
      };
      const axiosStub = vi.spyOn(HttpClient.prototype, 'patch').mockResolvedValue({});

      // Act
      await client.updateKeys(keys, token);

      // Assert
      expect(axiosStub).toHaveBeenCalledWith(
        '/user/keys',
        {
          ecc: {
            publicKey: 'pub',
            privateKey: 'priv',
          },
          kyber: {
            publicKey: 'pubKyber',
            privateKey: 'privKyber',
          },
        },
        headers,
      );
    });
  });

  describe('-> security details', () => {
    it('Should call with right parameters & return correct content', async () => {
      // Arrange
      const postStub = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        hasKeys: true,
        sKey: 'gibberish',
        tfa: true,
      });
      const { client, headers } = clientAndHeaders();
      const email = 'my@email.com';

      // Act
      const body = await client.securityDetails(email);

      // Assert
      expect(postStub).toHaveBeenCalledWith(
        '/auth/login',
        {
          email: email,
        },
        headers,
      );
      expect(body).toEqual({
        encryptedSalt: 'gibberish',
        tfaEnabled: true,
      });
    });

    it('Should return boolean value on null param response', async () => {
      // Arrange
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({
        hasKeys: true,
        sKey: 'gibberish',
        tfa: null,
      });
      const { client } = clientAndHeaders();
      const email = 'my@email.com';

      // Act
      const body = await client.securityDetails(email);

      // Assert
      expect(body).toEqual({
        encryptedSalt: 'gibberish',
        tfaEnabled: false,
      });
    });
  });

  describe('-> generate twoFactorAuth code', () => {
    it('Should call with right params & return data', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        qr: 'qr',
        code: 'code',
      });
      const { client, headers } = clientAndHeadersWithToken();

      // Act
      const body = await client.generateTwoFactorAuthQR();

      // Assert
      expect(callStub).toHaveBeenCalledWith('/auth/tfa', headers);
      expect(body).toEqual({
        qr: 'qr',
        backupKey: 'code',
      });
    });
  });

  describe('-> disable twoFactorAuth', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'delete').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();
      const pass = 'pass',
        code = 'code';

      // Act
      const body = await client.disableTwoFactorAuth(pass, code);

      // Assert
      expect(callStub).toHaveBeenCalledWith('/auth/tfa', headers, {
        pass: pass,
        code: code,
      });
      expect(body).toEqual({});
    });
  });

  describe('-> store twoFactorAuth key', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();
      const backupKey = 'key',
        code = 'code',
        pass = 'pass';

      // Act
      const body = await client.storeTwoFactorAuthKey(backupKey, code, pass);

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        '/auth/tfa',
        {
          key: backupKey,
          code: code,
          pass: pass,
        },
        headers,
      );
      expect(body).toEqual({});
    });
  });

  describe('-> send email to deactivate account', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const email = 'my@email';

      // Act
      const body = await client.sendDeactivationEmail(email);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`/deactivate/${email}`, headers);
      expect(body).toEqual({});
    });
  });

  describe('-> confirm account deactivation', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';

      // Act
      const body = await client.confirmDeactivation(token);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`/confirmDeactivation/${token}`, headers);
      expect(body).toEqual({});
    });
  });

  describe('Account setup after payment', () => {
    const captchaToken = 'captcha-token';

    function setupDetails(): CompleteAccountSetupPayload {
      return {
        token: 'setup-token',
        name: 'Jane',
        lastname: 'Doe',
        password: 'encrypted-password',
        mnemonic: 'encrypted-mnemonic',
        salt: 'encrypted-salt',
        keys: {
          ecc: { publicKey: 'ecc-public', privateKeyEncrypted: 'ecc-private' },
          kyber: { publicKey: 'kyber-public', privateKeyEncrypted: 'kyber-private' },
        },
        referrer: 'referrer-code',
      };
    }

    it('When the user completes the setup, then the token, credentials and keys go with the captcha', async () => {
      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithCaptcha(captchaToken);

      await client.completeAccountSetup(setupDetails());

      expect(postCall).toHaveBeenCalledWith(
        'users/pre-created-users/complete-setup',
        {
          token: 'setup-token',
          name: 'Jane',
          lastname: 'Doe',
          password: 'encrypted-password',
          mnemonic: 'encrypted-mnemonic',
          salt: 'encrypted-salt',
          keys: {
            ecc: { publicKey: 'ecc-public', privateKey: 'ecc-private' },
            kyber: { publicKey: 'kyber-public', privateKey: 'kyber-private' },
          },
          referrer: 'referrer-code',
        },
        headers,
      );
      expect(postCall.mock.calls[0][2]).toHaveProperty('x-internxt-captcha', captchaToken);
    });

    it('When the setup is completed, then the user gets the same session data as after signing up', async () => {
      const sessionData = { token: 'token', newToken: 'new-token', user: { email: 'jane@internxt.com' }, uuid: 'uuid' };
      vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue(sessionData);
      const { client } = clientAndHeadersWithCaptcha(captchaToken);

      const session = await client.completeAccountSetup(setupDetails());

      expect(session).toStrictEqual(sessionData);
    });

    it('When the user asks for the setup email again, then the email is sent with the captcha', async () => {
      const postCall = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue(undefined);
      const { client, headers } = clientAndHeadersWithCaptcha(captchaToken);

      await client.resendAccountSetupEmail('jane@internxt.com');

      expect(postCall).toHaveBeenCalledWith(
        'users/pre-created-users/setup-email',
        { email: 'jane@internxt.com' },
        headers,
      );
      expect(postCall.mock.calls[0][2]).toHaveProperty('x-internxt-captcha', captchaToken);
    });

    it('When logging in to an account pending setup, then the error is recognised as a pending setup', async () => {
      vi.spyOn(HttpClient.prototype, 'post').mockRejectedValue(
        forbiddenResponseError({ message: 'The account setup is pending', code: ACCOUNT_SETUP_PENDING_ERROR_CODE }),
      );
      const { client } = clientAndHeaders();

      const loginError = await client.securityDetails('jane@internxt.com').catch((error: unknown) => error);

      expect(isAccountSetupPendingError(loginError)).toBe(true);
    });

    it('When the app error carries the pending setup code, then it is recognised as a pending setup', () => {
      const appError = new AppError('The account setup is pending', 403, ACCOUNT_SETUP_PENDING_ERROR_CODE);

      expect(isAccountSetupPendingError(appError)).toBe(true);
    });

    it('When login is forbidden for another reason, then it is not recognised as a pending setup', async () => {
      vi.spyOn(HttpClient.prototype, 'post').mockRejectedValue(forbiddenResponseError({ message: 'Forbidden' }));
      const { client } = clientAndHeaders();

      const loginError = await client.securityDetails('jane@internxt.com').catch((error: unknown) => error);

      expect(isAccountSetupPendingError(loginError)).toBe(false);
      expect(isAccountSetupPendingError(new Error('Network error'))).toBe(false);
    });
  });

  describe('-> send email unblock account', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const email = 'email@gmail.com';

      // Act
      const body = await client.requestUnblockAccount(email);

      // Assert
      expect(callStub).toHaveBeenCalledWith('users/unblock-account', { email }, headers);
      expect(body).toEqual({});
    });
  });

  describe('-> unblock account', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';

      // Act
      const body = await client.unblockAccount(token);

      // Assert
      expect(callStub).toHaveBeenCalledWith('users/unblock-account', { token }, headers);
      expect(body).toEqual({});
    });
  });

  describe('-> change password with link', () => {
    it('Should call with right params without private keys', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';

      await client.changePasswordWithLink(token, password, salt, mnemonic);

      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
        },
        headers,
      );
    });

    it('Should call with right params including private keys', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';
      const privateKeys = {
        ecc: 'newEccKey',
        kyber: 'newKyberKey',
      };

      await client.changePasswordWithLink(token, password, salt, mnemonic, privateKeys);

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
          privateKeys,
        },
        headers,
      );
    });
  });
  describe('-> change password with link v2', () => {
    it('Should call with right params without keys', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';

      await client.changePasswordWithLinkV2(token, password, salt, mnemonic);

      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account-v2?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
        },
        headers,
      );
    });

    it('Should call with right params including private keys', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';
      const privateKeys = {
        ecc: 'newEccKey',
        kyber: 'newKyberKey',
      };

      await client.changePasswordWithLinkV2(token, password, salt, mnemonic, { private: privateKeys });

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account-v2?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
          privateKeys,
          publicKeys: undefined,
        },
        headers,
      );
    });

    it('Should call with right params including private and public keys', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';
      const privateKeys = {
        ecc: 'newEccPrivateKey',
        kyber: 'newKyberPrivateKey',
      };
      const publicKeys = {
        ecc: 'eccPublicKey',
        kyber: 'kyberPublicKey',
      };

      await client.changePasswordWithLinkV2(token, password, salt, mnemonic, {
        private: privateKeys,
        public: publicKeys,
      });

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account-v2?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
          privateKeys,
          publicKeys,
        },
        headers,
      );
    });

    it('Should call with right params including only public keys (legacy backup without private keys)', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();
      const token = 'token';
      const password = 'newPassword';
      const salt = 'newSalt';
      const mnemonic = 'newMnemonic';
      const publicKeys = {
        ecc: 'eccPublicKey',
        kyber: 'kyberPublicKey',
      };

      await client.changePasswordWithLinkV2(token, password, salt, mnemonic, {
        public: publicKeys,
      });

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        `/users/recover-account-v2?token=${token}&reset=false`,
        {
          password,
          salt,
          mnemonic,
          privateKeys: undefined,
          publicKeys,
        },
        headers,
      );
    });
  });
  describe('Legacy recover account', () => {
    it('Should call with right params & return values', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'put').mockResolvedValue({});
      const { client, headers } = clientAndHeaders();

      const payload = {
        token: 'recovery-token',
        encryptedPassword: 'encrypted-password',
        encryptedSalt: 'encrypted-salt',
        encryptedMnemonic: 'encrypted-mnemonic',
        eccEncryptedMnemonic: 'ecc-encrypted-mnemonic',
        kyberEncryptedMnemonic: 'kyber-encrypted-mnemonic',
        keys: {
          ecc: {
            public: 'ecc-public-key',
            private: 'ecc-private-key',
          },
          kyber: {
            public: 'kyber-public-key',
            private: 'kyber-private-key',
          },
        },
      };

      // Act
      const result = await client.legacyRecoverAccount(payload);

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        '/users/legacy-recover-account',
        {
          token: payload.token,
          password: payload.encryptedPassword,
          salt: payload.encryptedSalt,
          mnemonic: payload.encryptedMnemonic,
          asymmetricEncryptedMnemonic: {
            ecc: payload.eccEncryptedMnemonic,
            hybrid: payload.kyberEncryptedMnemonic,
          },
          keys: payload.keys,
        },
        headers,
      );
      expect(result).toEqual({});
    });
  });
});

function clientAndHeaders(
  apiUrl = '',
  clientName = 'c-name',
  clientVersion = '0.1',
): {
  client: Auth;
  headers: object;
} {
  const appDetails: AppDetails = {
    clientName: clientName,
    clientVersion: clientVersion,
  };
  const client = Auth.client(apiUrl, appDetails);
  const headers = basicHeaders({ clientName, clientVersion });
  return { client, headers };
}

function clientAndHeadersWithToken(
  apiUrl = '',
  clientName = 'c-name',
  clientVersion = '0.1',
  token = 'token',
): {
  client: Auth;
  headers: object;
} {
  const appDetails: AppDetails = {
    clientName: clientName,
    clientVersion: clientVersion,
  };
  const apiSecurity: ApiSecurity = {
    token: token,
  };
  const client = Auth.client(apiUrl, appDetails, apiSecurity);
  const headers = headersWithToken({ clientName, clientVersion, token });
  return { client, headers };
}

function clientAndHeadersWithCaptcha(
  captchaToken: string,
  clientName = 'c-name',
  clientVersion = '0.1',
): {
  client: Auth;
  headers: object;
} {
  const customHeaders = { 'x-internxt-captcha': captchaToken };
  const appDetails: AppDetails = { clientName, clientVersion, customHeaders };
  const client = Auth.client('', appDetails);
  const headers = basicHeaders({ clientName, clientVersion, customHeaders });
  return { client, headers };
}

function forbiddenResponseError(responseBody: object): AxiosResponseError {
  const response = { status: 403, data: responseBody, headers: {} } as AxiosResponse;
  return new AxiosResponseError('Request failed with status code 403', 'post /auth/login', response);
}

function getAxiosDefaults(auth: Auth) {
  const httpClient = (auth as unknown as { client: HttpClient }).client;
  return (httpClient as unknown as { axios: { defaults: { withCredentials?: boolean } } }).axios.defaults;
}

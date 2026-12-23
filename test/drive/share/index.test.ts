import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PublicDownloadType, SharedFiles, SharingInfo, SharingMeta } from '../../../src/drive/share/types';
import { Share } from '../../../src/drive';
import { headersWithToken } from '../../../src/shared/headers';
import { ApiSecurity, AppDetails } from '../../../src/shared';
import { HttpClient } from '../../../src/shared/http/client';

describe('# share service tests', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  describe('delete share by id', () => {
    it('Should be called with right arguments & return content', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'delete').mockResolvedValue({
        deleted: true,
        shareId: '1',
      });
      const { client, headers } = clientAndHeadersWithToken();
      const shareId = '1';

      // Act
      const body = await client.deleteShareLink(shareId);

      // Assert
      expect(callStub).toHaveBeenCalledWith('/storage/share/1', headers);
      expect(body).toEqual({
        deleted: true,
        shareId: '1',
      });
    });
  });

  describe('Validate Invitation', () => {
    it('Valid invitation', async () => {
      // Arrange
      const mockUuid = '550e8400-e29b-41d4-a716-446655440000';

      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        uuid: mockUuid,
      });
      const { client, headers } = clientAndHeadersWithToken();
      const shareId = mockUuid;

      // Act
      const body = await client.validateInviteExpiration(shareId);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/invites/${mockUuid}/validate`, headers);
      expect(body).toEqual({
        uuid: mockUuid,
      });
    });
  });

  describe('Add password to public sharing', () => {
    it('Add password', async () => {
      // Arrange
      const mockUuid = '550e8400-e29b-41d4-a716-446655440000';
      const sharedFile: SharingMeta = {
        id: '1',
        itemId: 'file123',
        itemType: 'file',
        ownerId: 'user123',
        sharedWith: 'user456',
        encryptionKey: 'sampleEncryptionKey',
        encryptedCode: 'sampleEncryptedCode',
        encryptedPassword: 'sampleEncryptedPassword',
        encryptionAlgorithm: 'AES-256',
        createdAt: new Date(),
        updatedAt: new Date(),
        type: 'private',
        item: {} as SharedFiles,
        itemToken: 'sampleItemToken',
      };

      const callStub = vi.spyOn(HttpClient.prototype, 'patch').mockResolvedValue(sharedFile);
      const { client, headers } = clientAndHeadersWithToken();

      // Act
      const body = await client.saveSharingPassword(mockUuid, 'encryptedPassword');

      // Assert
      expect(callStub).toHaveBeenCalledWith(
        `sharings/${mockUuid}/password`,
        { encryptedPassword: 'encryptedPassword' },
        headers,
      );
      expect(body).toEqual(sharedFile);
    });
  });

  describe('Remove password', () => {
    it('Password removed', async () => {
      // Arrange
      const mockUuid = '550e8400-e29b-41d4-a716-446655440000';

      const callStub = vi.spyOn(HttpClient.prototype, 'delete').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();

      // Act
      await client.removeSharingPassword(mockUuid);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/${mockUuid}/password`, headers);
    });
  });

  describe('get sharing meta', () => {
    it('When the password has special characters, then it is sent encoded', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();
      const sharingId = '550e8400-e29b-41d4-a716-446655440000';
      const password = 'p@ss wörd/&';

      // Act
      await client.getSharingMeta(sharingId, 'code', password);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/${sharingId}/meta`, {
        ...headers,
        'x-share-code': 'code',
        'x-share-password': encodeURIComponent(password),
      });
    });
  });

  describe('get public shared item info', () => {
    it('Should be called with sharingId and return basic info', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        plainName: 'anyname',
        size: 30,
        type: 'pdf',
      });
      const { client, headers } = clientAndHeadersWithToken();
      const mockUuid = '550e8400-e29b-41d4-a716-446655440000';

      // Act
      const body = await client.getPublicSharedItemInfo(mockUuid);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/public/${mockUuid}/item`, headers);
      expect(body).toEqual({
        plainName: 'anyname',
        size: 30,
        type: 'pdf',
      });
    });
  });

  describe('get shares list', () => {
    it('Should be called with right arguments & return content', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        list: 'some',
      });
      const { client, headers } = clientAndHeadersWithToken();

      // Act
      const body = await client.getShareLinks();

      // Assert
      expect(callStub).toHaveBeenCalledWith('/storage/share/list?page=0&perPage=50', headers);
      expect(body).toEqual({
        list: 'some',
      });
    });

    it('Should be called with right pagination & return content', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        list: 'some',
      });
      const { client, headers } = clientAndHeadersWithToken();

      // Act
      const body = await client.getShareLinks(2, 100);

      // Assert
      expect(callStub).toHaveBeenCalledWith('/storage/share/list?page=2&perPage=100', headers);
      expect(body).toEqual({
        list: 'some',
      });
    });
  });

  describe('get shared folder size', () => {
    it('Should be called with right arguments & return folder size', async () => {
      // Arrange
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({
        size: 30,
      });
      const { client, headers } = clientAndHeadersWithToken();
      const mockUuid = '550e8400-e29b-41d4-a716-446655440000';

      // Act
      const body = await client.getSharedFolderSize(mockUuid);

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/public/${mockUuid}/folder/size`, headers);
      expect(body).toEqual({
        size: 30,
      });
    });
  });

  describe('Get sharing info', () => {
    it('When the sharing info is requested, then the right data should be returned', async () => {
      const mockedResponse: SharingInfo = {
        invitationsCount: 0,
        publicSharing: {
          encryptedCode: 'encrypted-code',
          id: 'sharing-id',
          isPasswordProtected: false,
        },
        type: 'public',
      };
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue(mockedResponse);
      const { client, headers } = clientAndHeadersWithToken();
      const mockId = 'item-id';
      const mockedItemType = 'item-type';

      // Act
      const body = await client.getSharingInfo({ itemId: mockId, itemType: mockedItemType });

      // Assert
      expect(callStub).toHaveBeenCalledWith(`sharings/${mockedItemType}/${mockId}/info`, headers);
      expect(body).toStrictEqual(mockedResponse);
    });
  });

  describe('get public shared folder content', () => {
    const folderId = 'folder-id';

    it('When an access token is provided, then it is sent in the x-share-access-token header', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();

      await client.getPublicSharedFolderContent(
        folderId,
        'folders',
        'tkn',
        1,
        20,
        'the-code',
        'views:ASC',
        'access-token',
      );

      expect(callStub).toHaveBeenCalledWith(
        `sharings/public/items/${folderId}/folders?token=tkn&page=1&perPage=20&orderBy=views:ASC`,
        { ...headers, 'x-share-code': 'the-code', 'x-share-access-token': 'access-token' },
      );
    });

    it('When no access token is provided, then only the base and code headers are sent', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'get').mockResolvedValue({});
      const { client, headers } = clientAndHeadersWithToken();

      await client.getPublicSharedFolderContent(folderId, 'files', 'tkn', 0, 50, 'the-code', 'createdAt:DESC');

      expect(callStub).toHaveBeenCalledWith(
        `sharings/public/items/${folderId}/files?token=tkn&page=0&perPage=50&orderBy=createdAt:DESC`,
        { ...headers, 'x-share-code': 'the-code' },
      );
      expect(callStub.mock.calls[0][1]).not.toHaveProperty('x-share-access-token');
    });
  });

  describe('Public download links', () => {
    const payload = { type: PublicDownloadType.File, fileUuids: ['file-uuid'], token: 'folder-token' };

    it('When links of a protected sharing are requested, then the code and access token are sent', async () => {
      const response = {
        links: [{ fileUuid: 'file-uuid', urls: ['url'], index: 'index', hmac: 'hmac', encryptionKey: 'key' }],
        failed: ['failed-uuid'],
      };
      const callStub = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue(response);
      const { client, headers } = clientAndHeadersWithToken();

      const result = await client.getPublicDownloadLinks('sharing-id', payload, 'the-code', 'access-token');

      expect(callStub).toHaveBeenCalledWith('sharings/public/sharing-id/download-links', payload, {
        ...headers,
        'x-share-code': 'the-code',
        'x-share-access-token': 'access-token',
      });
      expect(result).toStrictEqual(response);
    });

    it('When the sharing has no password, then only the code is sent', async () => {
      const callStub = vi.spyOn(HttpClient.prototype, 'post').mockResolvedValue({ links: [], failed: [] });
      const { client, headers } = clientAndHeadersWithToken();

      await client.getPublicDownloadLinks('sharing-id', payload, 'the-code');

      expect(callStub).toHaveBeenCalledWith('sharings/public/sharing-id/download-links', payload, {
        ...headers,
        'x-share-code': 'the-code',
      });
    });
  });

  function clientAndHeadersWithToken(
    apiUrl = '',
    clientName = 'c-name',
    clientVersion = '0.1',
    token = 'my-token',
  ): {
    client: Share;
    headers: object;
  } {
    const appDetails: AppDetails = {
      clientName: clientName,
      clientVersion: clientVersion,
    };
    const apiSecurity: ApiSecurity = {
      token: token,
    };
    const client = Share.client(apiUrl, appDetails, apiSecurity);
    const headers = headersWithToken({ clientName, clientVersion, token });
    return { client, headers };
  }
});

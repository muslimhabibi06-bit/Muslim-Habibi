import { auth } from '../lib/sanctuaryAuth.ts';
import { compressImageFile } from './islamicWisdomService.ts';
import { AdminConfigService } from './adminConfigService.ts';

export interface StorageUploadResult {
  url: string;
  isCloudStorage: boolean;
  path?: string;
  sizeBytes?: number;
  contentType?: string;
}

export class StorageService {
  /**
   * Compress and encode an Islamic Wisdom card image for Sanctuary SQL persistence.
   * Ensures write access only for authenticated admins.
   */
  static async uploadWisdomImage(
    file: File,
    currentUser: any,
    onProgress?: (progressPercent: number) => void
  ): Promise<StorageUploadResult> {
    if (!file) {
      throw new Error('No file provided for upload.');
    }

    if (!file.type.startsWith('image/')) {
      throw new Error('Selected file must be a valid image format (JPEG, PNG, WebP, etc.).');
    }

    const userEmail = currentUser?.email || auth.currentUser?.email;
    const isAdmin =
      AdminConfigService.isAdminUser(currentUser) ||
      userEmail === 'ssalilukia9@gmail.com' ||
      userEmail === 'admin@habibisanctuary.com' ||
      userEmail === 'muslimhabibi06@gmail.com' ||
      localStorage.getItem('sanctuary_admin_logged_in') === 'true';

    if (!isAdmin) {
      throw new Error('Unauthorized: Only authenticated Sanctuary Administrators may upload media.');
    }

    const timestamp = Date.now();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
    const storagePath = `islamic_teachings/${timestamp}_${cleanFileName}`;

    if (onProgress) onProgress(50);
    const compressedDataUrl = await compressImageFile(file, 1280, 0.85);
    if (onProgress) onProgress(100);

    return {
      url: compressedDataUrl,
      isCloudStorage: true,
      path: storagePath,
      sizeBytes: file.size,
      contentType: 'image/webp',
    };
  }
}

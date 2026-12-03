import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

export const BOESMAN_DEFAULT_FOLDER_ID = '1vd-NOlgVimyXQu3YgsSREc7Rte9ZwANG';
export const BOESMAN_DEFAULT_FOLDER_URL =
  'https://drive.google.com/drive/folders/1vd-NOlgVimyXQu3YgsSREc7Rte9ZwANG?usp=drive_link';

const SCOPES = ['https://www.googleapis.com/auth/drive.readonly'];

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

const provider = new GoogleAuthProvider();
for (const scope of SCOPES) {
  provider.addScope(scope);
}
provider.setCustomParameters({ prompt: 'select_account' });

// Strict in-memory token cache (never persisted to localStorage or sessionStorage)
let isSigningIn = false;
let cachedAccessToken: string | null = null;

export interface LoadedDrivePhoto {
  id: string;
  name: string;
  objectUrl: string;
  image: HTMLImageElement;
}

export function extractDriveFolderId(input: string): string {
  const trimmed = input.trim();
  const folderMatch = trimmed.match(/folders\/([A-Za-z0-9_-]{10,})/);
  if (folderMatch) return folderMatch[1];
  const idMatch = trimmed.match(/[?&]id=([A-Za-z0-9_-]{10,})/);
  if (idMatch) return idMatch[1];
  if (/^[A-Za-z0-9_-]{10,}$/.test(trimmed)) return trimmed;
  return BOESMAN_DEFAULT_FOLDER_ID;
}

export function initDriveAuth(
  onAuthSuccess?: (user: User, token: string) => void,
  onAuthSignedOut?: () => void
) {
  return onAuthStateChanged(auth, (user: User | null) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess?.(user, cachedAccessToken);
      } else if (!isSigningIn) {
        cachedAccessToken = null;
        onAuthSignedOut?.();
      }
    } else {
      cachedAccessToken = null;
      onAuthSignedOut?.();
    }
  });
}

export async function signInWithGoogleForDrive(): Promise<{
  user: User;
  accessToken: string;
}> {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Google Drive access token was not returned.');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === 'auth/popup-blocked') {
      throw new Error(
        'Sign-in popup was blocked by your browser. Allow popups for this preview or use Local Photos.'
      );
    }
    if (code === 'auth/popup-closed-by-user') {
      throw new Error('Google sign-in popup was closed before completing.');
    }
    throw err;
  } finally {
    isSigningIn = false;
  }
}

export function getCachedDriveToken(): string | null {
  return cachedAccessToken;
}

export async function signOutGoogleDrive(): Promise<void> {
  await auth.signOut();
  cachedAccessToken = null;
}

interface DriveFileEntry {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  shortcutDetails?: {
    targetId?: string;
    targetMimeType?: string;
  };
}

const WEB_NATIVE_IMAGE_MIMES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp|tiff?)$/i;

function isImageEntry(entry: DriveFileEntry): boolean {
  const mime = (
    entry.mimeType === 'application/vnd.google-apps.shortcut' &&
    entry.shortcutDetails?.targetMimeType
      ? entry.shortcutDetails.targetMimeType
      : entry.mimeType || ''
  ).toLowerCase();

  if (mime.startsWith('image/')) return true;
  if (IMAGE_EXT_RE.test(entry.name || '')) return true;
  return false;
}

async function verifyFolderAccess(folderId: string, accessToken: string): Promise<void> {
  const params = new URLSearchParams({
    fields: 'id,name,mimeType',
    supportsAllDrives: 'true',
  });
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(folderId)}?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (res.status === 404 || res.status === 403) {
    throw new Error(
      'This Google account does not have permission to open that Drive folder. Sign in with the account that owns the folder, or share it.'
    );
  }
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Drive API error (${res.status}): ${errText || res.statusText}`);
  }
}

async function listFolderEntries(
  folderId: string,
  accessToken: string
): Promise<DriveFileEntry[]> {
  const q = `'${folderId}' in parents and trashed = false`;
  const params = new URLSearchParams({
    q,
    fields: 'files(id,name,mimeType,thumbnailLink,shortcutDetails(targetId,targetMimeType))',
    pageSize: '100',
    orderBy: 'name',
    supportsAllDrives: 'true',
    includeItemsFromAllDrives: 'true',
  });
  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Drive API error (${res.status}): ${errText || res.statusText}`);
  }
  const data = (await res.json()) as { files?: DriveFileEntry[] };
  return data.files ?? [];
}

function loadImageFromBlob(blob: Blob): Promise<{ objectUrl: string; image: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(blob);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve({ objectUrl, image: img });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode Drive image'));
    };
    img.src = objectUrl;
  });
}

async function fetchThumbnailBlob(thumbnailLink?: string): Promise<Blob | null> {
  if (!thumbnailLink) return null;
  const hiResUrl = thumbnailLink.replace(/=s\d+.*$/, '=s1600');
  try {
    // Do NOT send Authorization header to lh3.googleusercontent.com (avoids CORS preflight rejection)
    const res = await fetch(hiResUrl);
    if (res.ok) return await res.blob();
  } catch {
    // ignore
  }
  return null;
}

async function fetchAltMediaBlob(
  targetId: string,
  accessToken: string
): Promise<Blob | null> {
  try {
    const mediaUrl = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(targetId)}?alt=media&supportsAllDrives=true`;
    const res = await fetch(mediaUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    return await res.blob();
  } catch {
    return null;
  }
}

/**
 * Fetches image files from the specified Google Drive folder (including nested subfolders
 * and shortcuts, with automatic high-res transcode fallback for iPhone HEIC / DSLR RAW shots)
 * as untainted HTMLImageElements ready for 60fps HTML5 Canvas playback and MP4 export.
 */
export async function fetchDriveFolderPhotos(
  folderUrlOrId: string,
  accessToken: string,
  onProgress?: (loaded: number, total: number) => void,
  maxPhotos = 38
): Promise<LoadedDrivePhoto[]> {
  const rootFolderId = extractDriveFolderId(folderUrlOrId);
  await verifyFolderAccess(rootFolderId, accessToken);

  const visitedFolders = new Set<string>([rootFolderId]);
  const folderQueue: { id: string; depth: number }[] = [{ id: rootFolderId, depth: 0 }];
  const imageFiles: DriveFileEntry[] = [];
  let totalNonImageEntries = 0;

  while (folderQueue.length > 0 && imageFiles.length < maxPhotos && visitedFolders.size <= 16) {
    const current = folderQueue.shift()!;
    const entries = await listFolderEntries(current.id, accessToken);

    for (const entry of entries) {
      const effectiveMime = (
        entry.mimeType === 'application/vnd.google-apps.shortcut' &&
        entry.shortcutDetails?.targetMimeType
          ? entry.shortcutDetails.targetMimeType
          : entry.mimeType || ''
      ).toLowerCase();

      if (isImageEntry(entry)) {
        imageFiles.push(entry);
      } else if (
        effectiveMime === 'application/vnd.google-apps.folder' &&
        current.depth < 2
      ) {
        const subId =
          entry.mimeType === 'application/vnd.google-apps.shortcut' &&
          entry.shortcutDetails?.targetId
            ? entry.shortcutDetails.targetId
            : entry.id;
        if (!visitedFolders.has(subId)) {
          visitedFolders.add(subId);
          folderQueue.push({ id: subId, depth: current.depth + 1 });
        }
      } else {
        totalNonImageEntries += 1;
      }
    }
  }

  const selected = imageFiles.slice(0, maxPhotos);
  if (selected.length === 0) {
    if (totalNonImageEntries > 0) {
      throw new Error(
        `Found ${totalNonImageEntries} non-image files in this Drive folder, but no photos (.jpg/.png/.heic).`
      );
    }
    return [];
  }

  const results: LoadedDrivePhoto[] = [];
  let completed = 0;
  onProgress?.(0, selected.length);

  // Download in bounded parallel batches of 4 for fast, smooth loading
  const concurrency = 4;
  for (let i = 0; i < selected.length; i += concurrency) {
    const batch = selected.slice(i, i + concurrency);
    const batchLoaded = await Promise.all(
      batch.map(async (file): Promise<LoadedDrivePhoto | null> => {
        try {
          const targetId =
            file.mimeType === 'application/vnd.google-apps.shortcut' &&
            file.shortcutDetails?.targetId
              ? file.shortcutDetails.targetId
              : file.id;
          const effectiveMime = (
            file.mimeType === 'application/vnd.google-apps.shortcut' &&
            file.shortcutDetails?.targetMimeType
              ? file.shortcutDetails.targetMimeType
              : file.mimeType || ''
          ).toLowerCase();

          const isWebNative = WEB_NATIVE_IMAGE_MIMES.has(effectiveMime);

          // Try native alt=media first for JPG/PNG/WebP; for HEIC/RAW try Drive transcoded thumbnail first
          if (isWebNative) {
            const mediaBlob = await fetchAltMediaBlob(targetId, accessToken);
            if (mediaBlob) {
              try {
                const { objectUrl, image } = await loadImageFromBlob(mediaBlob);
                return { id: file.id, name: file.name, objectUrl, image };
              } catch {
                // fallback below
              }
            }
          }

          const thumbBlob = await fetchThumbnailBlob(file.thumbnailLink);
          if (thumbBlob) {
            try {
              const { objectUrl, image } = await loadImageFromBlob(thumbBlob);
              return { id: file.id, name: file.name, objectUrl, image };
            } catch {
              // fallback below
            }
          }

          if (!isWebNative) {
            const mediaBlob = await fetchAltMediaBlob(targetId, accessToken);
            if (mediaBlob) {
              const { objectUrl, image } = await loadImageFromBlob(mediaBlob);
              return { id: file.id, name: file.name, objectUrl, image };
            }
          }

          return null;
        } catch {
          return null;
        } finally {
          completed += 1;
          onProgress?.(completed, selected.length);
        }
      })
    );
    for (const item of batchLoaded) {
      if (item) results.push(item);
    }
  }

  return results;
}

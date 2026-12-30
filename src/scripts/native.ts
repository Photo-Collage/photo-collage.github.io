// Native helpers for the Android app (Capacitor). The web build never loads the plugins:
// every import is dynamic and runs only when the page is inside the native shell.

type CapGlobal = { isNativePlatform?: () => boolean; getPlatform?: () => string };

export const isNative = () => !!(window as unknown as { Capacitor?: CapGlobal }).Capacitor?.isNativePlatform?.();
export const platform = () => (window as unknown as { Capacitor?: CapGlobal }).Capacitor?.getPlatform?.() ?? 'web';

const ALBUM = 'Collage';

function toDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

async function albumId(): Promise<string | undefined> {
  const { Media } = await import('@capacitor-community/media');
  const root = platform() === 'android' ? (await Media.getAlbumsPath()).path : '';
  const find = async () =>
    (await Media.getAlbums()).albums.find((a) => a.name === ALBUM && (!root || a.identifier.startsWith(root)));
  let a = await find();
  if (!a) {
    await Media.createAlbum({ name: ALBUM });
    a = await find();
  }
  return a?.identifier;
}

/** Saves the image into the "Collage" album of the phone gallery. */
export async function saveToGallery(blob: Blob, fileName: string) {
  const { Media } = await import('@capacitor-community/media');
  const path = await toDataUrl(blob);
  await Media.savePhoto({ path, albumIdentifier: await albumId(), fileName: fileName.replace(/\.\w+$/, '') });
}

/** Opens the system share sheet with the image as a file. */
export async function shareFile(blob: Blob, fileName: string) {
  const { Filesystem, Directory } = await import('@capacitor/filesystem');
  const { Share } = await import('@capacitor/share');
  const data = (await toDataUrl(blob)).split(',')[1];
  const { uri } = await Filesystem.writeFile({ path: fileName, data, directory: Directory.Cache });
  await Share.share({ files: [uri] });
}

/**
 * Android back button. Pages can take it first: listen for the cancelable `native-back`
 * event on window and call preventDefault() when they closed a sheet or a selection.
 * Otherwise it goes back a page, and from the app home it leaves the app.
 */
export async function initBackButton() {
  if (!isNative()) return;
  const { App } = await import('@capacitor/app');
  App.addListener('backButton', ({ canGoBack }) => {
    const ev = new Event('native-back', { cancelable: true });
    if (!window.dispatchEvent(ev)) return;
    const home = /^\/([a-z]{2}(-[a-z]{2})?\/)?(app\/)?(index\.html)?$/.test(location.pathname);
    if (home) App.exitApp();
    else if (canGoBack) history.back();
    else location.href = (document.querySelector('.brand') as HTMLAnchorElement | null)?.href || '/';
  });
}

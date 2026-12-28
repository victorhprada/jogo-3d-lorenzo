// Takes a thing of the shop out of the game: its keepsake opens in 3D on the player's own device, and through the camera where the device can.
// The files are in public/loja, one for each item: loja/lembrancas.mjs writes them.
import type { ItemId } from './catalog.ts';

const fileOf = (id: ItemId) => `${import.meta.env.BASE_URL}loja/${id}.glb`;
const link = (set: (a: HTMLAnchorElement) => void) => { const a = document.createElement('a'); set(a); a.click(); };

/** How this device shows a model: 'quick-look' on iPhone and iPad, 'scene-viewer' on Android, and a file to keep anywhere else. */
export function viewer(): 'quick-look' | 'scene-viewer' | 'file' {
  if (document.createElement('a').relList.supports('ar')) return 'quick-look';
  return /android/i.test(navigator.userAgent) ? 'scene-viewer' : 'file';
}
/** What the button says. */
export const viewLabel = () => (viewer() === 'file' ? 'Baixar em 3D' : 'Ver em 3D na sua casa');

/** Call it from a click. It rejects when the file cannot be fetched, as with no internet. */
export async function view(id: ItemId, name: string) {
  const how = viewer(), file = new URL(fileOf(id), location.href).href;
  if (how === 'scene-viewer') {
    // Google's viewer fetches the file itself; without it, the phone just downloads the file.
    location.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(file)}&mode=ar_preferred&title=${encodeURIComponent(name)}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(file)};end;`;
    return;
  }
  if (how === 'file') {
    if (!(await fetch(file, { method: 'HEAD' })).ok) throw new Error(file);
    link((a) => { a.href = file; a.download = `${name}.glb`; });
    return;
  }
  // Apple's viewer wants its own kind of file, made here from ours: only who asks for it pays for the conversion.
  const [{ GLTFLoader }, { USDZExporter }] = await Promise.all([import('three/addons/loaders/GLTFLoader.js'), import('three/addons/exporters/USDZExporter.js')]);
  const { scene } = await new GLTFLoader().loadAsync(file);
  scene.updateWorldMatrix(true, true);
  const usdz = await new USDZExporter().parseAsync(scene, { maxTextureSize: 512, quickLookCompatible: true });
  const url = URL.createObjectURL(new Blob([usdz as BlobPart], { type: 'model/vnd.usdz+zip' }));
  // The viewer only opens from a link that holds a picture.
  link((a) => { a.rel = 'ar'; a.href = url; a.download = `${name}.usdz`; a.append(document.createElement('img')); });
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

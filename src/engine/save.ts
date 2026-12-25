// Saving and sharing the finished picture.

export function toBlob(canvas: HTMLCanvasElement, type = 'image/jpeg', quality = 0.93): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('could not make the picture'))), type, quality);
  });
}

function asFile(blob: Blob, name: string) {
  return new File([blob], name, { type: blob.type });
}

/** True when the phone can hand a picture to other apps (Photos, Instagram, WhatsApp). */
export function canShare(blob: Blob, name: string): boolean {
  try {
    return typeof navigator.canShare === 'function' && typeof File !== 'undefined' && navigator.canShare({ files: [asFile(blob, name)] });
  } catch {
    return false;
  }
}

/** Opens the phone's share sheet. Returns false if the guest closed it or it is not supported. */
export async function share(blob: Blob, name: string, text: string): Promise<boolean> {
  try {
    await navigator.share({ files: [asFile(blob, name)], title: 'Maison Portrait', text });
    return true;
  } catch {
    return false;
  }
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 8000);
}

export const isTouch = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || navigator.maxTouchPoints > 1;

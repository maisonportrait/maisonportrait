// Camera, uploads and the built-in demo scene.

export type Facing = 'user' | 'environment';
/** 'busy' means there is a camera, but the phone or another app took it away. */
export type CamError = 'denied' | 'unavailable' | 'busy';

export async function openCamera(facing: Facing): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error('no camera api'), { name: 'NotFoundError' });
  return navigator.mediaDevices.getUserMedia({
    video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1440 } },
    audio: false,
  });
}

export function closeCamera(stream: MediaStream | null) {
  stream?.getTracks().forEach((t) => t.stop());
}

/**
 * Turns the back camera's torch on or off. Many Android phones allow it; iPhones and front cameras
 * do not, and then this returns false so the booth lights the screen instead.
 */
export async function setTorch(stream: MediaStream | null, on: boolean): Promise<boolean> {
  const track = stream?.getVideoTracks()[0];
  const caps = track && typeof track.getCapabilities === 'function' ? (track.getCapabilities() as { torch?: boolean }) : null;
  if (!track || !caps?.torch) return false;
  try {
    await track.applyConstraints({ advanced: [{ torch: on } as MediaTrackConstraintSet] });
    return true;
  } catch {
    return false;
  }
}

export function camErrorKind(err: unknown): CamError {
  const name = (err as { name?: string })?.name ?? '';
  if (name === 'NotAllowedError' || name === 'SecurityError' || name === 'PermissionDeniedError') return 'denied';
  return name === 'NotReadableError' || name === 'AbortError' ? 'busy' : 'unavailable';
}

/** Instagram, Facebook and TikTok open links in their own mini browser, where the camera is often blocked. */
export function inAppBrowser(): string | null {
  const ua = navigator.userAgent || '';
  if (/Instagram/i.test(ua)) return 'Instagram';
  if (/FBAN|FBAV|FB_IAB/i.test(ua)) return 'Facebook';
  if (/TikTok|musical_ly|Bytedance/i.test(ua)) return 'TikTok';
  return null;
}

const MAX_SIDE = 1800;

/** Copy the current camera picture, flipped if it is the selfie camera so it matches what the guest saw. */
export function grabFrame(src: CanvasImageSource, w: number, h: number, mirror: boolean): HTMLCanvasElement {
  const k = Math.min(1, MAX_SIDE / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.round(w * k);
  c.height = Math.round(h * k);
  const ctx = c.getContext('2d')!;
  if (mirror) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
  ctx.drawImage(src, 0, 0, c.width, c.height);
  return c;
}

/** Turn a photo picked from the phone into a shot. */
export async function fileToShot(file: File): Promise<HTMLCanvasElement | null> {
  try {
    let src: ImageBitmap | HTMLImageElement;
    let w: number;
    let h: number;
    if ('createImageBitmap' in window) {
      try {
        src = await createImageBitmap(file, { imageOrientation: 'from-image' });
      } catch {
        src = await createImageBitmap(file);
      }
      w = src.width;
      h = src.height;
    } else {
      const url = URL.createObjectURL(file);
      const im = new Image();
      await new Promise<void>((res, rej) => { im.onload = () => res(); im.onerror = () => rej(new Error('bad image')); im.src = url; });
      URL.revokeObjectURL(url);
      src = im;
      w = im.naturalWidth;
      h = im.naturalHeight;
    }
    return grabFrame(src, w, h, false);
  } catch (err) {
    console.warn('[booth] could not open that photo', err);
    return null;
  }
}

/** A drawn stand-in so the booth can be shown on a computer with no camera. */
export class DemoScene {
  readonly canvas = document.createElement('canvas');
  private ctx: CanvasRenderingContext2D;
  constructor() {
    this.canvas.width = 720;
    this.canvas.height = 960;
    this.ctx = this.canvas.getContext('2d')!;
    this.draw(0);
  }
  draw(t: number) {
    const ctx = this.ctx;
    const W = 720;
    const H = 960;
    const sway = Math.sin(t / 900) * 10;
    const bob = Math.sin(t / 650) * 6;
    const wall = ctx.createLinearGradient(0, 0, W, H);
    wall.addColorStop(0, '#D9C2A4');
    wall.addColorStop(1, '#B58F72');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, W, H);
    // window light
    const light = ctx.createRadialGradient(560, 150, 20, 560, 150, 420);
    light.addColorStop(0, 'rgba(255,244,214,.95)');
    light.addColorStop(1, 'rgba(255,244,214,0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, W, H);
    // plant
    ctx.fillStyle = '#4F7A4B';
    for (let i = 0; i < 5; i++) {
      ctx.save();
      ctx.translate(96, 700);
      ctx.rotate(-0.9 + i * 0.42 + sway * 0.002);
      ctx.beginPath();
      ctx.ellipse(0, -150, 30, 150, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#C96B4B';
    ctx.fillRect(40, 700, 116, 260);
    // person
    ctx.save();
    ctx.translate(sway, bob);
    ctx.fillStyle = '#7A1626';
    ctx.beginPath();
    ctx.ellipse(380, 990, 300, 330, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#C98E6B';
    ctx.fillRect(338, 560, 84, 140);
    ctx.fillStyle = '#2B1A14';
    ctx.beginPath();
    ctx.ellipse(380, 410, 176, 216, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#D9A07C';
    ctx.beginPath();
    ctx.ellipse(380, 440, 138, 178, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2B1A14';
    ctx.beginPath();
    ctx.ellipse(380, 300, 150, 92, 0, Math.PI, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(326, 430, 13, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(434, 430, 13, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#9C3B45';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(380, 505, 52, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#E9B44C';
    ctx.beginPath();
    ctx.arc(232, 470, 15, 0, Math.PI * 2);
    ctx.arc(528, 470, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(246,241,232,.92)';
    ctx.font = '500 22px Jost, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('D E M O   ·   N O   C A M E R A', W / 2, H - 36);
  }
}

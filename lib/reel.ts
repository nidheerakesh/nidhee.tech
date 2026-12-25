import { clamp } from "./dive";

/** Splits a pack made by art/export.py: a count, that many lengths, then the pictures one after another. */
export function unpack(pack: ArrayBuffer): Blob[] {
  const count = new DataView(pack).getUint32(0, true);
  const lengths = new Uint32Array(pack, 4, count);
  let at = 4 + count * 4;
  return Array.from(lengths, (length) => new Blob([pack.slice(at, (at += length))], { type: "image/webp" }));
}

const AHEAD = 7;

/** A moving shot, kept as compressed pictures. Only the few around the current one are ever held decoded. */
export class Reel {
  private frames: Blob[] = [];
  private decoded = new Map<number, ImageBitmap>();
  private pending = new Set<number>();
  private loading: Promise<boolean> | undefined;
  private wanted = 0;
  /** Called when a picture that was asked for has arrived. */
  onframe?: () => void;

  constructor(private url: string) {}

  get length() { return this.frames.length; }
  get ready() { return this.decoded.size > 0; }

  /** Resolves to whether the shot can be played. `at` (0 to 1) is where it will start. */
  load(at = 0): Promise<boolean> {
    return (this.loading ??= fetch(this.url)
      .then((response) => (response.ok ? response.arrayBuffer() : Promise.reject(new Error(String(response.status)))))
      .then(async (pack) => {
        this.frames = unpack(pack);
        this.wanted = Math.round(at * (this.length - 1));
        await this.decode(this.wanted);
        this.fill();
        return this.ready;
      })
      .catch(() => {
        this.loading = undefined; // A dropped connection can be tried again.
        return false;
      }));
  }

  /** The picture for this moment, or the nearest one that is ready. */
  at(progress: number): { index: number; picture: ImageBitmap } | undefined {
    if (!this.length) return;
    this.wanted = Math.round(clamp(progress) * (this.length - 1));
    this.fill();
    let index = -1;
    for (const i of this.decoded.keys()) if (index < 0 || Math.abs(i - this.wanted) < Math.abs(index - this.wanted)) index = i;
    const picture = this.decoded.get(index);
    return picture && { index, picture };
  }

  private fill() {
    for (const [i, picture] of this.decoded) {
      if (Math.abs(i - this.wanted) > AHEAD + 2 && this.decoded.size > 1) {
        picture.close();
        this.decoded.delete(i);
      }
    }
    for (let d = 0; d <= AHEAD; d++) for (const i of [this.wanted + d, this.wanted - d]) void this.decode(i);
  }

  private async decode(i: number) {
    const frame = this.frames[i];
    if (!frame || this.decoded.has(i) || this.pending.has(i) || this.pending.size > 5) return;
    this.pending.add(i);
    try {
      this.decoded.set(i, await createImageBitmap(frame));
      this.onframe?.();
    } catch {
      this.frames[i] = this.frames[i - 1] ?? this.frames[i + 1] ?? frame;
    } finally {
      this.pending.delete(i);
    }
    this.fill();
  }
}

const small = () => innerWidth < 700;
const saving = () => {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  return connection?.saveData === true || /2g|3g/.test(connection?.effectiveType ?? "");
};
const reels = new Map<string, Reel>();

/** Undefined on slow connections and for people who asked their browser to save data. */
export function reel(name: string): Reel | undefined {
  if (saving() || typeof createImageBitmap !== "function") return;
  const url = `/cake/${name}${small() ? "-small" : ""}.reel`;
  if (!reels.has(url)) reels.set(url, new Reel(url));
  return reels.get(url);
}

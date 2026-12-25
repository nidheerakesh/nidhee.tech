import type { SectionId } from "@/content/types";

export interface CakeBox { cx: number; top: number; height: number; rx: number; ry: number }
export interface LayerShape { id: SectionId; y: number; height: number; body: string; cream: string; labelY: number }

const CREAM = 10;

/** The curved front of a slab between two heights. */
function front({ cx, rx, ry }: CakeBox, from: number, to: number): string {
  const [left, right] = [cx - rx, cx + rx];
  return `M${left} ${from}V${to}A${rx} ${ry} 0 0 0 ${right} ${to}V${from}A${rx} ${ry} 0 0 1 ${left} ${from}Z`;
}

export function layerShapes(ids: SectionId[], box: CakeBox): LayerShape[] {
  return ids.map((id, i) => {
    const y = box.top + i * box.height;
    return {
      id,
      y,
      height: box.height,
      body: front(box, y, y + box.height),
      cream: front(box, y, y + CREAM),
      labelY: y + box.height / 2 + box.ry / 2,
    };
  });
}

/** Height of the front edge of the ellipse at x, measured down from its middle. */
export function frontEdge({ cx, rx, ry }: CakeBox, x: number): number {
  return ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
}

/** Icing that starts level with the cake's top edge and runs down in uneven drips. */
export function icingPath(box: CakeBox, from: number, drips: number[]): string {
  const left = box.cx - box.rx;
  const width = (box.rx * 2) / drips.length;
  const at = (x: number) => box.top + 4 + frontEdge(box, x);
  let path = `M${left} ${from}V${at(left)}`;
  drips.forEach((drop, i) => {
    const [a, b] = [left + i * width, left + (i + 1) * width];
    const low = Math.max(at(a), at(b)) + drop;
    path += `C${a + 1} ${low} ${b - 1} ${low} ${b} ${at(b)}`;
  });
  return `${path}V${from}A${box.rx} ${box.ry} 0 0 1 ${left} ${from}Z`.replace(/\d+\.\d+/g, (n) => Number(n).toFixed(1));
}

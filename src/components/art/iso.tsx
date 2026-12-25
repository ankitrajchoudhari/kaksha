/**
 * A tiny isometric drawing kit. A picture is a list of boxes in grid units, so new
 * artwork is data and not a new file from a designer.
 */

const COS = Math.cos(Math.PI / 6);
const SIN = 0.5;

/** x runs right and down, y runs left and down, z runs up. */
const project = (x: number, y: number, z: number): [number, number] => [(x - y) * COS, (x + y) * SIN - z];

const points = (...corners: [number, number, number][]) =>
  corners.map((corner) => project(...corner).map((n) => n.toFixed(2)).join(",")).join(" ");

export interface IsoBox {
  at: [x: number, y: number, z: number];
  size: [width: number, depth: number, height: number];
  color: IsoColor;
}

const SHADES = {
  wood: ["#e2b980", "#c4935a", "#a87843"],
  board: ["#2a705a", "#17513f", "#0d3529"],
  navy: ["#3f5587", "#263a66", "#17243d"],
  paper: ["#ffffff", "#dfe7ee", "#c3ced9"],
  marigold: ["#f9c955", "#eda71a", "#b57a06"],
  ribbon: ["#df5569", "#c0253d", "#8d172b"],
  sky: ["#b9d6e8", "#8fb7d1", "#6896b5"],
  slate: ["#93a2b4", "#718196", "#526176"],
} as const;
export type IsoColor = keyof typeof SHADES;

function Box({ at: [x, y, z], size: [w, d, h], color }: IsoBox) {
  const [top, left, right] = SHADES[color];
  return (
    <g strokeLinejoin="round" strokeWidth="0.03">
      <polygon fill={top} stroke={top} points={points([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h])} />
      <polygon fill={left} stroke={left} points={points([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z])} />
      <polygon fill={right} stroke={right} points={points([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z])} />
    </g>
  );
}

/** Boxes are painted in the order given, so list the furthest first. */
export function IsoArt({ boxes, className }: { boxes: IsoBox[]; className?: string }) {
  const corners = boxes.flatMap(({ at: [x, y, z], size: [w, d, h] }) =>
    [0, 1].flatMap((i) => [0, 1].flatMap((j) => [0, 1].map((k) => project(x + w * i, y + d * j, z + h * k)))),
  );
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  const [left, top] = [Math.min(...xs), Math.min(...ys)];
  return (
    <svg aria-hidden className={className} viewBox={[left - 0.1, top - 0.1, Math.max(...xs) - left + 0.2, Math.max(...ys) - top + 0.2].map((n) => n.toFixed(2)).join(" ")}>
      {boxes.map((box, index) => (
        <Box key={index} {...box} />
      ))}
    </svg>
  );
}

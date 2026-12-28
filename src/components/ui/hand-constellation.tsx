import { clampProgress } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

export const HAND_LANDMARK_COUNT = 21;

export const HAND_CONNECTIONS: readonly (readonly [number, number])[] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 4],
  [0, 5],
  [5, 6],
  [6, 7],
  [7, 8],
  [5, 9],
  [9, 10],
  [10, 11],
  [11, 12],
  [9, 13],
  [13, 14],
  [14, 15],
  [15, 16],
  [13, 17],
  [17, 18],
  [18, 19],
  [19, 20],
];

export type HandPoint = readonly [number, number];
export type HandPoseName = "open" | "pinch" | "point";
export type HandConstellationTone = "signal" | "success";

export const HAND_POSES: Record<HandPoseName, readonly HandPoint[]> = {
  open: [
    [100, 222],
    [76, 205],
    [58, 187],
    [45, 168],
    [34, 146],
    [77, 176],
    [67, 140],
    [61, 110],
    [58, 80],
    [100, 170],
    [101, 128],
    [101, 94],
    [101, 60],
    [123, 177],
    [133, 137],
    [139, 106],
    [145, 78],
    [144, 191],
    [162, 158],
    [174, 134],
    [186, 108],
  ],
  pinch: [
    [100, 222],
    [78, 206],
    [62, 190],
    [56, 170],
    [60, 152],
    [80, 176],
    [70, 158],
    [62, 148],
    [60, 144],
    [100, 172],
    [104, 132],
    [106, 98],
    [107, 68],
    [124, 180],
    [136, 142],
    [143, 112],
    [148, 84],
    [144, 193],
    [160, 164],
    [171, 142],
    [182, 118],
  ],
  point: [
    [100, 222],
    [80, 206],
    [72, 192],
    [78, 178],
    [90, 172],
    [80, 176],
    [72, 138],
    [68, 102],
    [66, 66],
    [100, 172],
    [104, 148],
    [98, 134],
    [86, 136],
    [124, 180],
    [132, 160],
    [124, 148],
    [112, 148],
    [144, 192],
    [154, 178],
    [150, 166],
    [140, 164],
  ],
};

const FINGERTIP_INDICES = new Set([4, 8, 12, 16, 20]);

const toneClasses: Record<HandConstellationTone, { line: string; joint: string }> = {
  signal: { line: "stroke-signal", joint: "fill-on-ink stroke-ink" },
  success: { line: "stroke-success", joint: "fill-on-ink stroke-ink" },
};

interface HandConstellationProps {
  pose?: HandPoseName | readonly HandPoint[];
  draw?: number;
  tone?: HandConstellationTone;
  label?: string;
  className?: string;
}

function resolvePose(pose: HandPoseName | readonly HandPoint[]): readonly HandPoint[] {
  if (typeof pose === "string") {
    return HAND_POSES[pose];
  }

  return pose.length === HAND_LANDMARK_COUNT ? pose : HAND_POSES.open;
}

export function HandConstellation({
  pose = "open",
  draw = 1,
  tone = "signal",
  label,
  className,
}: HandConstellationProps) {
  const progress = clampProgress(draw);
  const points = resolvePose(pose);
  const colors = toneClasses[tone];
  const jointOpacity = clampProgress((progress - 0.55) / 0.45);

  return (
    <svg
      viewBox="0 0 200 240"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      focusable="false"
      className={cn("h-auto w-full overflow-visible", className)}
      data-draw={progress.toFixed(2)}
      data-pose={typeof pose === "string" ? pose : "custom"}
    >
      <g fill="none" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        {HAND_CONNECTIONS.map(([from, to], index) => {
          const [x1, y1] = points[from] ?? [0, 0];
          const [x2, y2] = points[to] ?? [0, 0];
          const lineProgress = clampProgress((progress - index * 0.02) / 0.62);

          return (
            <path
              key={`${from}-${to}`}
              data-hand-line=""
              d={`M ${x1} ${y1} L ${x2} ${y2}`}
              pathLength={1}
              strokeDasharray={1}
              strokeDashoffset={1 - lineProgress}
              strokeOpacity={0.8}
              className={colors.line}
            />
          );
        })}
      </g>
      <g strokeWidth={2} opacity={jointOpacity}>
        {points.slice(0, HAND_LANDMARK_COUNT).map(([x, y], index) => {
          const isTip = FINGERTIP_INDICES.has(index);

          return (
            <circle
              key={index}
              data-hand-joint=""
              cx={x}
              cy={y}
              r={isTip ? 5.2 : 4.2}
              strokeDasharray={isTip ? "2 2.4" : undefined}
              className={colors.joint}
            />
          );
        })}
      </g>
    </svg>
  );
}

export type { HandConstellationProps };

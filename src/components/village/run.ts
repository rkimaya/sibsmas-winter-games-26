import type { GameId } from '../../types';

/* The route from the bottom of the main road to each shop's doorstep, in
   scene units. The bends follow the painted roads in Scenery. */

type Point = [number, number];

const BEND: Point[] = [[720, 785], [570, 712]];
const POND_ROAD: Point[] = [...BEND, [585, 618], [775, 574]];
const TOP_ROAD: Point[] = [...POND_ROAD, [955, 547], [1000, 500]];

const ROUTES: Record<GameId, Point[]> = {
  logo: [[700, 790], [520, 822], [370, 850], [210, 794]],
  trivia: [[1010, 822], [1200, 850], [1400, 794]],
  spelling: [...BEND, [570, 655], [485, 625], [385, 484]],
  survey: [...POND_ROAD, [975, 544], [1105, 604], [1230, 484]],
  price: [...TOP_ROAD, [900, 465], [700, 480], [606, 376]],
  sing: [...TOP_ROAD, [990, 376]],
};

/** People shrink as they get further up the hill. */
const sizeAt = (y: number) => 0.42 + (Math.max(372, y) - 372) * 0.00116;

/** Keyframes that carry someone from where they stand to the shop's door at a steady pace. */
export function runFrames(from: { x: number; y: number; s: number }, shop: GameId): Keyframe[] {
  const points: Point[] = [[from.x, from.y], ...ROUTES[shop]];
  const reach = [0];
  points.forEach((p, i) => { if (i) reach.push(reach[i - 1] + Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1])); });
  const total = reach[reach.length - 1];
  const frames: Keyframe[] = points.map(([x, y], i) => ({
    offset: (reach[i] / total) * 0.94, opacity: 1,
    transform: `translate(${x}px, ${y}px) scale(${i ? sizeAt(y) : from.s})`,
  }));
  const [x, y] = points[points.length - 1];
  frames.push({ offset: 1, opacity: 0, transform: `translate(${x}px, ${y - 6}px) scale(${sizeAt(y) * 0.9})` });
  return frames;
}

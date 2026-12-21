export type Anchor = { x: number; y: number; side: number };
type Travel = { position: number; velocity: number };

// Exact step of a critically damped spring. Time is in seconds, distance in
// chapters. Keeping velocity across gestures allows a turn without a jump.
export function followScroll(current: Travel, target: number, dt: number): Travel {
  const frequency = 12;
  const offset = current.position - target;
  const speed = current.velocity + frequency * offset;
  const decay = Math.exp(-frequency * dt);
  const position = target + (offset + speed * dt) * decay;
  const velocity = (current.velocity - frequency * speed * dt) * decay;
  if (Math.abs(target - position) < .0008 && Math.abs(velocity) < .01)
    return { position: target, velocity: 0 };
  return { position, velocity };
}

const spin = [5, 136, 260, 395];
const smooth = (t: number) => t * t * (3 - 2 * t);
const phase = (t: number) => smooth(Math.min(1, Math.max(0, t)));

// Clear the crossing only while the figure is catching up. Pausing a drag
// between two chapters must never leave their contents hidden.
export function contentOpacity(index: number, travel: number, goal: number) {
  const lag = phase((Math.abs(goal - travel) - .025) / .2);
  const across = phase((Math.abs(index - travel) - .14) / .31);
  return 1 - lag * across;
}

// Every pose depends on travel, not time or direction. A reverse gesture
// retraces the curve, including the brief foreshortening during a crossing.
export function knotPose(anchors: Anchor[], travel: number, height: number, narrow: boolean) {
  const point = Math.max(0, Math.min(anchors.length - 1, travel));
  const i = Math.min(anchors.length - 2, Math.floor(point));
  const a = anchors[i], b = anchors[i + 1];
  const t = point - i;
  const slide = smooth(t);
  const arc = t === 1 ? 0 : Math.sin(Math.PI * t);
  const tilt = i % 2 ? -arc : arc;
  // Move across the viewport before enlarging the knot into the article backdrop.
  const proximity = Math.max(0, 1 - Math.abs(point - 1));
  const backdrop = smooth(Math.max(0, (proximity - .34) / .66));
  const size = i === 0 ? backdrop : i === 1 ? 1 - backdrop : slide;
  const fade = narrow ? .6 : .22;
  return {
    x: a.x + (b.x - a.x) * slide,
    y: a.y + (b.y - a.y) * slide - height * (narrow ? .045 : .105) * tilt,
    side: (a.side + (b.side - a.side) * size) * (1 - .12 * arc),
    rotation: spin[i] + (spin[i + 1] - spin[i]) * t,
    opacity: .085 + .915 * (1 - backdrop) ** 2 * (1 - fade * arc ** 2),
    tilt,
    backdrop,
  };
}

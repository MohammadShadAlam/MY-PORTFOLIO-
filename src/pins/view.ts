import type { Ramp } from './ramps';
import type { PinSimulation } from './simulation';

/** Where the sculpture sits on screen (CSS pixels) and how it is turned (radians). */
export interface Pose {
  x: number;
  y: number;
  radius: number;
  /** PI / 2 faces the viewer, 0 is edge-on. */
  tilt: number;
  yaw: number;
  roll: number;
  /** Relief height in disc radii. */
  amp: number;
}

/** Anything that can draw the simulation. */
export interface PinView {
  resize(width: number, height: number, pixelRatio: number): void;
  render(sim: PinSimulation, pose: Pose, ramp: Ramp, time: number): void;
  /** Screen position → point on the sculpture. */
  locate(x: number, y: number): { x: number; z: number } | null;
  clear(): void;
  /** Cheaper drawing for slow machines. */
  simplify(): void;
  dispose(): void;
}

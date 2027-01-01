/**
 * PredictedPath.ts
 *
 * The path of a puck worked out on the turntable, with the centrifugal and
 * Coriolis forces each counted or left out. All four cases have exact solutions.
 */

import { Vector2 } from "scenerystack/dot";
import type { PuckSlide } from "../../common/model/PuckSlide.js";
import { DISK_RADIUS, MAX_THROW_TIME } from "../../NonInertialReferenceFramesConstants.js";

/** The puck moves less than 2 cm in this time (s). */
const SEARCH_STEP = 0.005;

export type CountedForces = {
  readonly centrifugal: boolean;
  readonly coriolis: boolean;
};

export class PredictedPath {
  private readonly slide: PuckSlide;
  private readonly forces: CountedForces;

  /** @param slide - the real motion, which supplies the launch and the rotation */
  public constructor(slide: PuckSlide, forces: CountedForces) {
    this.slide = slide;
    this.forces = forces;
  }

  /** When the prediction first leaves the turntable, or the time limit for a throw (s). */
  public get exitTime(): number {
    let time = 0;
    while (time < MAX_THROW_TIME && this.positionAt(time).magnitude <= DISK_RADIUS) {
      time += SEARCH_STEP;
    }
    return Math.min(time, MAX_THROW_TIME);
  }

  /** Smallest distance between the predicted path and a place on the turntable (m). */
  public closestApproachTo(place: Vector2): number {
    const end = this.exitTime;
    let closest = Number.POSITIVE_INFINITY;
    for (let time = 0; time <= end; time += SEARCH_STEP) {
      closest = Math.min(closest, this.positionAt(time).distance(place));
    }
    return closest;
  }

  /** Predicted position on the turntable (m). */
  public positionAt(time: number): Vector2 {
    const { start, launchVelocity, angularVelocity } = this.slide;
    const { centrifugal, coriolis } = this.forces;
    const angle = angularVelocity * time;
    if (angle === 0 || !(centrifugal || coriolis)) {
      return start.plus(launchVelocity.timesScalar(time));
    }
    if (centrifugal && coriolis) {
      return this.slide.diskPositionAt(time);
    }
    if (centrifugal) {
      // r″ = ω² r
      return start.timesScalar(Math.cosh(angle)).plus(launchVelocity.timesScalar(Math.sinh(angle) / angularVelocity));
    }
    // v′ = −2ω × v turns the velocity at a steady rate, so the path is a circle.
    const turn = 2 * angle;
    const along = (Math.sin(turn) / turn) * time;
    const right = ((1 - Math.cos(turn)) / turn) * time;
    return start
      .plus(launchVelocity.timesScalar(along))
      .plus(new Vector2(launchVelocity.y, -launchVelocity.x).timesScalar(right));
  }
}

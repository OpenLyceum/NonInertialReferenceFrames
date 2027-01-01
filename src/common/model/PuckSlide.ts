/**
 * PuckSlide.ts
 *
 * A puck that slides without friction across a turntable. No horizontal force
 * acts on it, so seen from the ground it moves in a straight line at constant
 * speed. Its motion as seen from the turntable is that line, turned back by the
 * angle the turntable has turned. Both are exact at any time.
 *
 * The two frames share an origin, at the center of the turntable, and their axes
 * line up at the launch.
 */

import { Vector2 } from "scenerystack/dot";
import { DISK_RADIUS } from "../../NonInertialReferenceFramesConstants.js";

/** The velocity at `position` of a turntable with the given angular velocity (rad/s). */
function rimVelocity(position: Vector2, angularVelocity: number): Vector2 {
  return new Vector2(-position.y, position.x).timesScalar(angularVelocity);
}

export class PuckSlide {
  public readonly start: Vector2;
  /** Launch velocity measured on the turntable (m/s). */
  public readonly launchVelocity: Vector2;
  /** Of the turntable, positive counterclockwise (rad/s). */
  public readonly angularVelocity: number;
  /** The puck keeps this velocity over the ground (m/s). */
  public readonly groundVelocity: Vector2;
  /** When the puck slides off the edge (s); infinite if it never does. */
  public readonly exitTime: number;

  public constructor(start: Vector2, launchVelocity: Vector2, angularVelocity: number) {
    this.start = start;
    this.launchVelocity = launchVelocity;
    this.angularVelocity = angularVelocity;
    // The thrower moves with the turntable, and the puck starts with that motion too.
    this.groundVelocity = launchVelocity.plus(rimVelocity(start, angularVelocity));
    this.exitTime = this.findExitTime();
  }

  public diskAngleAt(time: number): number {
    return this.angularVelocity * time;
  }

  public groundPositionAt(time: number): Vector2 {
    return this.start.plus(this.groundVelocity.timesScalar(time));
  }

  public diskPositionAt(time: number): Vector2 {
    return this.groundPositionAt(time).rotated(-this.diskAngleAt(time));
  }

  /** Velocity measured on the turntable (m/s). */
  public diskVelocityAt(time: number): Vector2 {
    return this.groundVelocity
      .rotated(-this.diskAngleAt(time))
      .minus(rimVelocity(this.diskPositionAt(time), this.angularVelocity));
  }

  /** Centrifugal force per kilogram, as seen from the turntable (m/s²). */
  public centrifugalAt(time: number): Vector2 {
    return this.diskPositionAt(time).timesScalar(this.angularVelocity ** 2);
  }

  /** Coriolis force per kilogram, as seen from the turntable (m/s²). */
  public coriolisAt(time: number): Vector2 {
    const velocity = this.diskVelocityAt(time);
    return new Vector2(velocity.y, -velocity.x).timesScalar(2 * this.angularVelocity);
  }

  private findExitTime(): number {
    const speedSquared = this.groundVelocity.magnitudeSquared;
    if (speedSquared === 0) {
      return Number.POSITIVE_INFINITY;
    }
    // Larger root of |start + velocity t|² = radius²; the start is never outside.
    const b = this.start.dot(this.groundVelocity);
    const c = this.start.magnitudeSquared - DISK_RADIUS ** 2;
    return (-b + Math.sqrt(Math.max(0, b * b - speedSquared * c))) / speedSquared;
  }
}

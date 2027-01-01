/**
 * CarriageDrop.ts
 *
 * A ball let go inside a train whose velocity is changing. Once it is free, only
 * gravity acts on it, so it keeps the forward speed the train had at the release.
 * Positions are measured from the floor below the point of release: a fixed point
 * of the platform, or a fixed point of the carriage.
 */

import { Vector2 } from "scenerystack/dot";
import { DROP_HEIGHT, GRAVITY } from "../../NonInertialReferenceFramesConstants.js";

export class CarriageDrop {
  /** Time to reach the floor (s), whatever the train does. */
  public readonly duration = Math.sqrt((2 * DROP_HEIGHT) / GRAVITY);

  /** Of the train, positive forward (m/s²). */
  public readonly acceleration: number;
  /** Of the train at the release (m/s). */
  public readonly trainSpeed: number;

  public constructor(acceleration: number, trainSpeed: number) {
    this.acceleration = acceleration;
    this.trainSpeed = trainSpeed;
  }

  /** How far the carriage has moved along the platform since the release (m). */
  public carriageShiftAt(time: number): number {
    return this.trainSpeed * time + (this.acceleration * time * time) / 2;
  }

  public platformPositionAt(time: number): Vector2 {
    return new Vector2(this.trainSpeed * time, DROP_HEIGHT - (GRAVITY * time * time) / 2);
  }

  public carriagePositionAt(time: number): Vector2 {
    return this.platformPositionAt(time).minusXY(this.carriageShiftAt(time), 0);
  }

  /** Forward velocity of the ball measured in the carriage (m/s). */
  public carriageForwardVelocityAt(time: number): number {
    return -this.acceleration * time;
  }

  /** Where the ball lands in the carriage, positive ahead of the release point (m). */
  public get landingOffset(): number {
    return this.carriagePositionAt(this.duration).x;
  }
}

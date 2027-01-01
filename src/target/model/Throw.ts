/**
 * Throw.ts
 *
 * One throw toward a receiver who stands on the turntable: whether it is caught,
 * when it is over, and how close it comes.
 */

import type { Vector2 } from "scenerystack/dot";
import type { PuckSlide } from "../../common/model/PuckSlide.js";
import { CATCH_RADIUS, MAX_THROW_TIME } from "../../NonInertialReferenceFramesConstants.js";

/** Spacing of the first search (s). The puck moves a few centimeters in this time. */
const SEARCH_STEP = 0.01;
const REFINEMENTS = 30;

export class Throw {
  public readonly slide: PuckSlide;
  public readonly receiver: Vector2;
  public readonly isCaught: boolean;
  /** Until the catch, or else until the puck leaves the turntable (s). */
  public readonly duration: number;
  /** Smallest distance from the receiver to the center of the puck (m). */
  public readonly closestApproach: number;

  public constructor(slide: PuckSlide, receiver: Vector2) {
    this.slide = slide;
    this.receiver = receiver;
    const end = Math.min(slide.exitTime, MAX_THROW_TIME);
    const closestTime = this.findClosestTime(end);
    this.closestApproach = this.distanceAt(closestTime);
    this.isCaught = this.closestApproach <= CATCH_RADIUS;
    this.duration = this.isCaught ? this.findCatchTime(closestTime) : end;
  }

  private distanceAt(time: number): number {
    return this.slide.diskPositionAt(time).distance(this.receiver);
  }

  /** Time of the first catch, or of the closest approach if there is none. */
  private findClosestTime(end: number): number {
    const count = Math.ceil(end / SEARCH_STEP);
    let best = 0;
    for (let i = 1; i <= count; i++) {
      if (this.distanceAt((i * end) / count) < this.distanceAt((best * end) / count)) {
        best = i;
      } else if (this.distanceAt((best * end) / count) <= CATCH_RADIUS) {
        break;
      }
    }
    let low = (Math.max(0, best - 1) * end) / count;
    let high = (Math.min(count, best + 1) * end) / count;
    for (let i = 0; i < REFINEMENTS; i++) {
      const third = (high - low) / 3;
      if (this.distanceAt(low + third) < this.distanceAt(high - third)) {
        high -= third;
      } else {
        low += third;
      }
    }
    return (low + high) / 2;
  }

  /** When the puck first comes within reach, by bisection. */
  private findCatchTime(closestTime: number): number {
    let outside = closestTime;
    while (outside > 0 && this.distanceAt(outside) <= CATCH_RADIUS) {
      outside = Math.max(0, outside - SEARCH_STEP);
    }
    let inside = closestTime;
    for (let i = 0; i < REFINEMENTS; i++) {
      const middle = (outside + inside) / 2;
      if (this.distanceAt(middle) <= CATCH_RADIUS) {
        inside = middle;
      } else {
        outside = middle;
      }
    }
    return inside;
  }
}

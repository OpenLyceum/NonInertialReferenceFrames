/**
 * TurntableModel.ts
 *
 * A puck slides across a turntable. Students predict which way it first veers,
 * as seen by someone who turns with the turntable.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import { PuckSlide } from "../../common/model/PuckSlide.js";
import { RunClock } from "../../common/model/RunClock.js";
import { rpmToRadiansPerSecond } from "../../common/model/units.js";
import {
  DISK_RADIUS,
  PUCK_SPEED_DEFAULT,
  PUCK_SPEED_RANGE,
  ROTATION_DEFAULT,
  ROTATION_RANGE,
} from "../../NonInertialReferenceFramesConstants.js";

/** From the center toward the right, or from the right-hand edge toward the center. */
export type LaunchPlace = "center" | "edge";
/** Side to which the puck first veers, from the puck's point of view. */
export type Veer = "left" | "straight" | "right";

export class TurntableModel implements TModel {
  /** Revolutions per minute, positive counterclockwise. */
  public readonly rotationProperty = new NumberProperty(ROTATION_DEFAULT, { range: ROTATION_RANGE });
  /** Measured on the turntable (m/s). */
  public readonly speedProperty = new NumberProperty(PUCK_SPEED_DEFAULT, { range: PUCK_SPEED_RANGE });
  public readonly launchPlaceProperty = new Property<LaunchPlace>("center");

  public readonly showForcesProperty = new BooleanProperty(false);
  public readonly showMarkProperty = new BooleanProperty(false);

  public readonly slideProperty: TReadOnlyProperty<PuckSlide>;
  public readonly veerProperty: TReadOnlyProperty<Veer>;
  public readonly clock: RunClock;

  /** Submitted when the puck is launched. */
  public readonly prediction = new ChoiceCheck<Veer>("straight");

  private readonly durationProperty: TReadOnlyProperty<number>;

  public constructor() {
    this.slideProperty = new DerivedProperty(
      [this.rotationProperty, this.speedProperty, this.launchPlaceProperty],
      (rotation, speed, place) =>
        new PuckSlide(
          place === "center" ? Vector2.ZERO : new Vector2(DISK_RADIUS, 0),
          new Vector2(place === "center" ? speed : -speed, 0),
          rpmToRadiansPerSecond(rotation),
        ),
    );
    // At the launch the centrifugal force is zero or along the line of motion, so only
    // the Coriolis force bends the path.
    this.veerProperty = new DerivedProperty([this.rotationProperty], (rotation): Veer => {
      return rotation > 0 ? "right" : rotation < 0 ? "left" : "straight";
    });
    this.durationProperty = new DerivedProperty([this.slideProperty], (slide) => slide.exitTime);
    this.clock = new RunClock(this.durationProperty);
    this.clock.startedEmitter.addListener(() => this.prediction.submit());
    this.slideProperty.lazyLink(() => {
      this.clock.rewind();
      this.prediction.clear();
    });
  }

  public step(dt: number): void {
    this.clock.step(dt);
  }

  public reset(): void {
    this.rotationProperty.reset();
    this.speedProperty.reset();
    this.launchPlaceProperty.reset();
    this.showForcesProperty.reset();
    this.showMarkProperty.reset();
    this.clock.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.clock.dispose();
    this.prediction.dispose();
    this.durationProperty.dispose();
    this.veerProperty.dispose();
    this.slideProperty.dispose();
    this.showMarkProperty.dispose();
    this.showForcesProperty.dispose();
    this.launchPlaceProperty.dispose();
    this.speedProperty.dispose();
    this.rotationProperty.dispose();
  }
}

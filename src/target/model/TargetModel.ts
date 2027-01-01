/**
 * TargetModel.ts
 *
 * Two people stand on a turntable and one throws a puck to the other. Students
 * aim with the help of a predicted path, which counts the centrifugal and Coriolis
 * forces only if they say so.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toRadians, Vector2, Vector2Property } from "scenerystack/dot";
import type { TModel } from "scenerystack/joist";
import { PuckSlide } from "../../common/model/PuckSlide.js";
import { RunClock } from "../../common/model/RunClock.js";
import { rpmToRadiansPerSecond } from "../../common/model/units.js";
import {
  AIM_RANGE,
  RECEIVER_DEFAULT,
  TARGET_ROTATION_DEFAULT,
  TARGET_ROTATION_RANGE,
  THROW_SPEED_DEFAULT,
  THROW_SPEED_RANGE,
  THROWER_POSITION,
} from "../../NonInertialReferenceFramesConstants.js";
import { PredictedPath } from "./PredictedPath.js";
import { Throw } from "./Throw.js";

export class TargetModel implements TModel {
  /** Revolutions per minute, positive counterclockwise. */
  public readonly rotationProperty = new NumberProperty(TARGET_ROTATION_DEFAULT, { range: TARGET_ROTATION_RANGE });
  /** Degrees counterclockwise from the direction of the receiver. */
  public readonly aimProperty = new NumberProperty(0, { range: AIM_RANGE });
  /** Measured on the turntable (m/s). */
  public readonly speedProperty = new NumberProperty(THROW_SPEED_DEFAULT, { range: THROW_SPEED_RANGE });
  /** Place of the receiver on the turntable (m). */
  public readonly receiverProperty = new Vector2Property(RECEIVER_DEFAULT);

  /** Forces that the predicted path counts. */
  public readonly countCentrifugalProperty = new BooleanProperty(false);
  public readonly countCoriolisProperty = new BooleanProperty(false);

  public readonly throwProperty: TReadOnlyProperty<Throw>;
  public readonly predictedPathProperty: TReadOnlyProperty<PredictedPath>;
  public readonly clock: RunClock;

  private readonly durationProperty: TReadOnlyProperty<number>;

  public constructor() {
    this.throwProperty = new DerivedProperty(
      [this.rotationProperty, this.aimProperty, this.speedProperty, this.receiverProperty],
      (rotation, aim, speed, receiver) => {
        const direction = receiver.minus(THROWER_POSITION).angle + toRadians(aim);
        const velocity = Vector2.createPolar(speed, direction);
        return new Throw(new PuckSlide(THROWER_POSITION, velocity, rpmToRadiansPerSecond(rotation)), receiver);
      },
    );
    this.predictedPathProperty = new DerivedProperty(
      [this.throwProperty, this.countCentrifugalProperty, this.countCoriolisProperty],
      (attempt, centrifugal, coriolis) => new PredictedPath(attempt.slide, { centrifugal, coriolis }),
    );
    this.durationProperty = new DerivedProperty([this.throwProperty], (attempt) => attempt.duration);
    this.clock = new RunClock(this.durationProperty);
    this.throwProperty.lazyLink(() => this.clock.rewind());
  }

  public step(dt: number): void {
    this.clock.step(dt);
  }

  public reset(): void {
    this.rotationProperty.reset();
    this.aimProperty.reset();
    this.speedProperty.reset();
    this.receiverProperty.reset();
    this.countCentrifugalProperty.reset();
    this.countCoriolisProperty.reset();
    this.clock.reset();
  }

  public dispose(): void {
    this.clock.dispose();
    this.durationProperty.dispose();
    this.predictedPathProperty.dispose();
    this.throwProperty.dispose();
    this.countCoriolisProperty.dispose();
    this.countCentrifugalProperty.dispose();
    this.receiverProperty.dispose();
    this.speedProperty.dispose();
    this.aimProperty.dispose();
    this.rotationProperty.dispose();
  }
}

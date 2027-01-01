/**
 * TrainModel.ts
 *
 * A ball is let go inside a train that speeds up or slows down. Students predict
 * where it lands in the carriage.
 */

import { BooleanProperty, DerivedProperty, NumberProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { TModel } from "scenerystack/joist";
import { ChoiceCheck } from "../../common/model/ChoiceCheck.js";
import { RunClock } from "../../common/model/RunClock.js";
import {
  TRAIN_ACCELERATION_DEFAULT,
  TRAIN_ACCELERATION_RANGE,
  TRAIN_SPEED_DEFAULT,
  TRAIN_SPEED_RANGE,
} from "../../NonInertialReferenceFramesConstants.js";
import { CarriageDrop } from "./CarriageDrop.js";

/** Place of the landing, relative to the point below the release. */
export type Landing = "behind" | "below" | "ahead";

export class TrainModel implements TModel {
  /** Acceleration of the train, positive forward (m/s²). */
  public readonly accelerationProperty = new NumberProperty(TRAIN_ACCELERATION_DEFAULT, {
    range: TRAIN_ACCELERATION_RANGE,
  });
  /** Speed of the train at the release (m/s). */
  public readonly speedProperty = new NumberProperty(TRAIN_SPEED_DEFAULT, { range: TRAIN_SPEED_RANGE });

  public readonly showForcesProperty = new BooleanProperty(false);
  public readonly showPlumbLineProperty = new BooleanProperty(false);

  public readonly dropProperty: TReadOnlyProperty<CarriageDrop>;
  public readonly landingProperty: TReadOnlyProperty<Landing>;
  public readonly clock: RunClock;

  /** Submitted when the ball is let go. */
  public readonly prediction = new ChoiceCheck<Landing>("below");

  private readonly durationProperty: TReadOnlyProperty<number>;

  public constructor() {
    this.dropProperty = new DerivedProperty(
      [this.accelerationProperty, this.speedProperty],
      (acceleration, speed) => new CarriageDrop(acceleration, speed),
    );
    this.landingProperty = new DerivedProperty([this.accelerationProperty], (acceleration): Landing => {
      return acceleration > 0 ? "behind" : acceleration < 0 ? "ahead" : "below";
    });
    this.durationProperty = new DerivedProperty([this.dropProperty], (drop) => drop.duration);
    this.clock = new RunClock(this.durationProperty);
    this.clock.startedEmitter.addListener(() => this.prediction.submit());
    this.dropProperty.lazyLink(() => {
      this.clock.rewind();
      this.prediction.clear();
    });
  }

  public step(dt: number): void {
    this.clock.step(dt);
  }

  public reset(): void {
    this.accelerationProperty.reset();
    this.speedProperty.reset();
    this.showForcesProperty.reset();
    this.showPlumbLineProperty.reset();
    this.clock.reset();
    this.prediction.reset();
  }

  public dispose(): void {
    this.clock.dispose();
    this.prediction.dispose();
    this.durationProperty.dispose();
    this.landingProperty.dispose();
    this.dropProperty.dispose();
    this.showPlumbLineProperty.dispose();
    this.showForcesProperty.dispose();
    this.speedProperty.dispose();
    this.accelerationProperty.dispose();
  }
}

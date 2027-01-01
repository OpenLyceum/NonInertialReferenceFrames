import { Vector2 } from "scenerystack/dot";
import { beforeEach, describe, expect, it } from "vitest";
import { PuckSlide } from "../../../src/common/model/PuckSlide.js";
import {
  AIM_RANGE,
  CATCH_RADIUS,
  RECEIVER_BOUNDS,
  TARGET_ROTATION_RANGE,
  THROW_SPEED_RANGE,
} from "../../../src/NonInertialReferenceFramesConstants.js";
import { type CountedForces, PredictedPath } from "../../../src/target/model/PredictedPath.js";
import { TargetModel } from "../../../src/target/model/TargetModel.js";

const CASES: CountedForces[] = [
  { centrifugal: false, coriolis: false },
  { centrifugal: true, coriolis: false },
  { centrifugal: false, coriolis: true },
  { centrifugal: true, coriolis: true },
];

describe("PredictedPath", () => {
  it("solves the equation of motion with just the counted forces", () => {
    const h = 1e-4;
    for (const omega of [-2, -0.5, 0, 0.5, 2]) {
      const slide = new PuckSlide(new Vector2(-1.6, 0), new Vector2(2, 0.7), omega);
      for (const forces of CASES) {
        const path = new PredictedPath(slide, forces);
        expect(path.positionAt(0).equalsEpsilon(slide.start, 1e-12)).toBe(true);
        for (const t of [h, 0.3, 1]) {
          const [before, now, after] = [path.positionAt(t - h), path.positionAt(t), path.positionAt(t + h)];
          const velocity = after.minus(before).timesScalar(1 / (2 * h));
          const acceleration = after
            .plus(before)
            .minus(now.timesScalar(2))
            .timesScalar(1 / (h * h));
          const expected = now
            .timesScalar(forces.centrifugal ? omega ** 2 : 0)
            .plus(new Vector2(velocity.y, -velocity.x).timesScalar(forces.coriolis ? 2 * omega : 0));
          expect(acceleration.distance(expected)).toBeLessThan(1e-5);
          if (t === h) {
            expect(velocity.distance(slide.launchVelocity)).toBeLessThan(2e-3);
          }
        }
      }
    }
  });
});

describe("TargetModel", () => {
  let model: TargetModel;
  beforeEach(() => {
    model = new TargetModel();
  });

  it("misses when aimed straight at the receiver, except at rest", () => {
    expect(model.throwProperty.value.isCaught).toBe(false);
    model.rotationProperty.value = 0;
    expect(model.throwProperty.value.isCaught).toBe(true);
  });

  it("stops a caught puck within reach of the receiver", () => {
    model.rotationProperty.value = 0;
    const { slide, duration, receiver } = model.throwProperty.value;
    expect(slide.diskPositionAt(duration).distance(receiver)).toBeCloseTo(CATCH_RADIUS, 6);
  });

  it("finds the closest approach", () => {
    for (const aim of [-30, 0, 25]) {
      model.aimProperty.value = aim;
      const { slide, receiver, closestApproach, isCaught, duration } = model.throwProperty.value;
      if (!isCaught) {
        let smallest = Number.POSITIVE_INFINITY;
        for (let i = 0; i <= 20000; i++) {
          smallest = Math.min(smallest, slide.diskPositionAt((i * duration) / 20000).distance(receiver));
        }
        expect(closestApproach).toBeCloseTo(smallest, 4);
      }
    }
  });

  it("can be solved for every rotation and every place of the receiver", () => {
    const aims: number[] = [];
    for (let aim = 0; aim <= AIM_RANGE.max; aim += 3) {
      aims.push(aim, -aim);
    }
    const { minX, maxX, centerX, minY, maxY } = RECEIVER_BOUNDS;
    for (let rpm = TARGET_ROTATION_RANGE.min; rpm <= TARGET_ROTATION_RANGE.max; rpm += 2) {
      model.rotationProperty.value = rpm;
      for (const x of [minX, centerX, maxX]) {
        for (const y of [minY, 0, maxY]) {
          model.receiverProperty.value = new Vector2(x, y);
          const isSolvable = [THROW_SPEED_RANGE.max, 3, 2].some((speed) => {
            model.speedProperty.value = speed;
            return aims.some((aim) => {
              model.aimProperty.value = aim;
              return model.throwProperty.value.isCaught;
            });
          });
          expect(isSolvable, `${rpm} rpm, receiver at ${x}, ${y}`).toBe(true);
        }
      }
    }
  });

  it("starts over when the throw changes, but not when the prediction does", () => {
    model.clock.advance(0.2);
    model.countCoriolisProperty.value = true;
    expect(model.clock.hasStartedProperty.value).toBe(true);
    model.aimProperty.value = 5;
    expect(model.clock.hasStartedProperty.value).toBe(false);
  });

  it("resets", () => {
    model.receiverProperty.value = new Vector2(1, 1);
    model.countCentrifugalProperty.value = true;
    model.clock.advance(9);
    model.reset();
    expect(model.receiverProperty.value.equals(new Vector2(1.2, 0.4))).toBe(true);
    expect(model.countCentrifugalProperty.value).toBe(false);
    expect(model.clock.hasStartedProperty.value).toBe(false);
  });
});

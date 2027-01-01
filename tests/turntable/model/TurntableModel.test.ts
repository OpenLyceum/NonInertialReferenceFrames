import { beforeEach, describe, expect, it } from "vitest";
import {
  PUCK_SPEED_RANGE,
  PUCK_SPEED_STEP,
  ROTATION_RANGE,
  ROTATION_STEP,
} from "../../../src/NonInertialReferenceFramesConstants.js";
import { type LaunchPlace, TurntableModel } from "../../../src/turntable/model/TurntableModel.js";

describe("TurntableModel", () => {
  let model: TurntableModel;
  beforeEach(() => {
    model = new TurntableModel();
  });

  it("names the side to which the path on the turntable first bends", () => {
    for (const place of ["center", "edge"] satisfies LaunchPlace[]) {
      model.launchPlaceProperty.value = place;
      for (const speed of [1, 1.5, 3]) {
        model.speedProperty.value = speed;
        for (let rpm = ROTATION_RANGE.min; rpm <= ROTATION_RANGE.max; rpm += ROTATION_STEP) {
          model.rotationProperty.value = rpm;
          const slide = model.slideProperty.value;
          const t = 0.05;
          const moved = slide.diskPositionAt(t).minus(slide.start);
          // Positive when the displacement is to the left of the launch direction.
          const left = slide.launchVelocity.crossScalar(moved);
          const veer = Math.abs(left) < 1e-12 ? "straight" : left > 0 ? "left" : "right";
          expect(model.veerProperty.value).toBe(veer);
        }
      }
    }
  });

  it("gives every launch a path long enough to see, that ends within a few seconds", () => {
    for (const place of ["center", "edge"] satisfies LaunchPlace[]) {
      model.launchPlaceProperty.value = place;
      for (let speed = PUCK_SPEED_RANGE.min; speed <= PUCK_SPEED_RANGE.max; speed += PUCK_SPEED_STEP) {
        model.speedProperty.value = speed;
        for (let rpm = ROTATION_RANGE.min; rpm <= ROTATION_RANGE.max; rpm += ROTATION_STEP) {
          model.rotationProperty.value = rpm;
          const slide = model.slideProperty.value;
          expect(slide.exitTime).toBeLessThan(4.01);
          const reach = Math.max(
            ...[0.25, 0.5, 0.75, 1].map((f) => slide.diskPositionAt(f * slide.exitTime).distance(slide.start)),
          );
          expect(reach, `${place}, ${speed} m/s, ${rpm} rpm`).toBeGreaterThan(0.13);
          // The whole path fits the speed graph.
          expect(slide.diskVelocityAt(slide.exitTime).magnitude).toBeLessThan(5);
        }
      }
    }
  });

  it("withdraws the prediction when a setting changes, and resets", () => {
    model.prediction.choiceProperty.value = "right";
    model.clock.advance(0.1);
    expect(model.prediction.submittedProperty.value).toBe("right");
    model.launchPlaceProperty.value = "edge";
    expect(model.prediction.submittedProperty.value).toBeNull();
    model.showForcesProperty.value = true;
    model.showMarkProperty.value = true;
    model.reset();
    expect(model.launchPlaceProperty.value).toBe("center");
    expect(model.showForcesProperty.value).toBe(false);
    expect(model.showMarkProperty.value).toBe(false);
    expect(model.prediction.choiceProperty.value).toBe("straight");
  });
});

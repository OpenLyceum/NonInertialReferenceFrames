import { beforeEach, describe, expect, it } from "vitest";
import { ROTATION_RANGE, ROTATION_STEP } from "../../../src/NonInertialReferenceFramesConstants.js";
import { type LaunchPlace, TurntableModel } from "../../../src/turntable/model/TurntableModel.js";

describe("TurntableModel", () => {
  let model: TurntableModel;
  beforeEach(() => {
    model = new TurntableModel();
  });

  it("names the side to which the path on the turntable first bends", () => {
    for (const place of ["center", "edge"] satisfies LaunchPlace[]) {
      model.launchPlaceProperty.value = place;
      for (const speed of [0.5, 1.5, 3]) {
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

  it("always lets the puck leave within a few seconds", () => {
    for (const place of ["center", "edge"] satisfies LaunchPlace[]) {
      model.launchPlaceProperty.value = place;
      model.speedProperty.value = 0.5;
      for (const rpm of [-20, 0, 20]) {
        model.rotationProperty.value = rpm;
        expect(model.slideProperty.value.exitTime).toBeLessThanOrEqual(8);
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

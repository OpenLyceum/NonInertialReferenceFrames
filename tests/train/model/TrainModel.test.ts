import { beforeEach, describe, expect, it } from "vitest";
import { CARRIAGE_LENGTH, DROP_HEIGHT, GRAVITY } from "../../../src/NonInertialReferenceFramesConstants.js";
import { CarriageDrop } from "../../../src/train/model/CarriageDrop.js";
import { TrainModel } from "../../../src/train/model/TrainModel.js";

describe("CarriageDrop", () => {
  it("lands (a/g) × height behind the release point, whatever the train's speed", () => {
    for (const a of [-4, -0.5, 0, 3, 4]) {
      for (const speed of [0, 4, 8]) {
        const drop = new CarriageDrop(a, speed);
        expect(drop.landingOffset).toBeCloseTo((-a / GRAVITY) * DROP_HEIGHT, 10);
        expect(drop.carriagePositionAt(drop.duration).y).toBeCloseTo(0, 10);
        expect(Math.abs(drop.landingOffset)).toBeLessThan(CARRIAGE_LENGTH / 2);
      }
    }
  });

  it("falls along a straight line in the carriage", () => {
    const drop = new CarriageDrop(3, 4);
    for (const t of [0.1, 0.3, 0.6]) {
      const { x, y } = drop.carriagePositionAt(t);
      expect(x / (DROP_HEIGHT - y)).toBeCloseTo(-3 / GRAVITY, 10);
    }
  });

  it("keeps the forward speed of the release over the platform", () => {
    const drop = new CarriageDrop(-2, 5);
    expect(drop.platformPositionAt(0.4).x).toBeCloseTo(2, 10);
  });
});

describe("TrainModel", () => {
  let model: TrainModel;
  beforeEach(() => {
    model = new TrainModel();
  });

  it("names the side on which the ball lands", () => {
    expect(model.landingProperty.value).toBe("behind");
    for (const a of [-4, -0.5, 0, 0.5, 4]) {
      model.accelerationProperty.value = a;
      const offset = model.dropProperty.value.landingOffset;
      expect(model.landingProperty.value).toBe(offset < 0 ? "behind" : offset > 0 ? "ahead" : "below");
    }
  });

  it("locks the prediction at the release and withdraws it when a setting changes", () => {
    model.prediction.choiceProperty.value = "behind";
    model.clock.advance(0.1);
    model.prediction.choiceProperty.value = "ahead";
    expect(model.prediction.submittedProperty.value).toBe("behind");
    model.speedProperty.value = 2;
    expect(model.prediction.submittedProperty.value).toBeNull();
    expect(model.clock.hasStartedProperty.value).toBe(false);
  });

  it("resets", () => {
    model.accelerationProperty.value = -1;
    model.showForcesProperty.value = true;
    model.showPlumbLineProperty.value = true;
    model.prediction.choiceProperty.value = "ahead";
    model.clock.advance(5);
    model.reset();
    expect(model.accelerationProperty.value).toBe(3);
    expect(model.showForcesProperty.value).toBe(false);
    expect(model.showPlumbLineProperty.value).toBe(false);
    expect(model.prediction.choiceProperty.value).toBe("below");
    expect(model.prediction.submittedProperty.value).toBeNull();
    expect(model.clock.hasStartedProperty.value).toBe(false);
  });
});

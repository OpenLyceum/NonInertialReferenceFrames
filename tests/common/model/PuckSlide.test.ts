import { Vector2 } from "scenerystack/dot";
import { describe, expect, it } from "vitest";
import { PuckSlide } from "../../../src/common/model/PuckSlide.js";
import { DISK_RADIUS } from "../../../src/NonInertialReferenceFramesConstants.js";

const SLIDES = [-2, -0.7, 0, 0.7, 2].flatMap((omega) => [
  new PuckSlide(Vector2.ZERO, new Vector2(1.5, 0), omega),
  new PuckSlide(new Vector2(2, 0), new Vector2(-1, 0), omega),
  new PuckSlide(new Vector2(-1.6, 0), new Vector2(2, 0.9), omega),
]);

describe("PuckSlide", () => {
  it("starts on the turntable with the launch velocity measured there", () => {
    for (const slide of SLIDES) {
      expect(slide.diskPositionAt(0).equalsEpsilon(slide.start, 1e-12)).toBe(true);
      expect(slide.diskVelocityAt(0).equalsEpsilon(slide.launchVelocity, 1e-12)).toBe(true);
    }
  });

  it("gives the puck the motion of the turntable under it", () => {
    // 2 m from the center at 1 rad/s, the turntable moves at 2 m/s.
    const slide = new PuckSlide(new Vector2(2, 0), new Vector2(-1, 0), 1);
    expect(slide.groundVelocity.equalsEpsilon(new Vector2(-1, 2), 1e-12)).toBe(true);
  });

  it("obeys Newton's second law on the turntable once both inertial forces are counted", () => {
    const h = 1e-4;
    for (const slide of SLIDES) {
      for (const t of [0.1, 0.4, 0.9]) {
        const velocity = slide
          .diskPositionAt(t + h)
          .minus(slide.diskPositionAt(t - h))
          .timesScalar(1 / (2 * h));
        const acceleration = slide
          .diskVelocityAt(t + h)
          .minus(slide.diskVelocityAt(t - h))
          .timesScalar(1 / (2 * h));
        expect(velocity.distance(slide.diskVelocityAt(t))).toBeLessThan(1e-6);
        expect(acceleration.distance(slide.centrifugalAt(t).plus(slide.coriolisAt(t)))).toBeLessThan(1e-6);
      }
    }
  });

  it("leaves the turntable at its edge", () => {
    for (const slide of SLIDES) {
      expect(slide.exitTime).toBeGreaterThan(0);
      expect(slide.groundPositionAt(slide.exitTime).magnitude).toBeCloseTo(DISK_RADIUS, 10);
      expect(slide.groundPositionAt(slide.exitTime / 2).magnitude).toBeLessThan(DISK_RADIUS);
    }
  });

  it("never leaves if it is at rest over the ground", () => {
    expect(new PuckSlide(new Vector2(-1, 0), new Vector2(0, 1), 1).exitTime).toBe(Number.POSITIVE_INFINITY);
  });
});

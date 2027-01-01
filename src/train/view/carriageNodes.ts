/**
 * carriageNodes.ts
 *
 * The train carriage, the plumb line that hangs in it, and the platform outside.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { CARRIAGE_HEIGHT, CARRIAGE_LENGTH, DROP_HEIGHT, GRAVITY } from "../../NonInertialReferenceFramesConstants.js";

const SCALE = 55;
/** The ball rests on the floor when its center is this far above it (pixels). */
const BALL_RADIUS = 7;
const WHEEL_RADIUS = 7;
const WALL_WIDTH = 4;
const PLUMB_LINE_X = -1.5 * SCALE;
const PLUMB_LINE_LENGTH = 1.1 * SCALE;
const POST_SPACING = 2 * SCALE;
/** Posts reach this far beyond anything that can come into view. */
const POST_COUNT = 24;

/** Maps positions measured from the landing point below the release. */
export const TRAIN_TRANSFORM = ModelViewTransform2.createSinglePointScaleInvertedYMapping(
  Vector2.ZERO,
  Vector2.ZERO,
  SCALE,
);

const WIDTH = CARRIAGE_LENGTH * SCALE;
const CEILING = BALL_RADIUS - CARRIAGE_HEIGHT * SCALE;

/** Distance from the landing point down to the rails (pixels). */
export const RAIL_DEPTH = BALL_RADIUS + WALL_WIDTH + 2 * WHEEL_RADIUS;

function createPlumbLine(
  accelerationProperty: TReadOnlyProperty<number>,
  visibleProperty: TReadOnlyProperty<boolean>,
): Node {
  const string = new Line(0, 0, 0, PLUMB_LINE_LENGTH, {
    stroke: NonInertialReferenceFramesColors.textColorProperty,
    lineWidth: 1.5,
  });
  const bob = new Circle(6, { y: PLUMB_LINE_LENGTH, fill: NonInertialReferenceFramesColors.textColorProperty });
  const plumbLine = new Node({ x: PLUMB_LINE_X, y: CEILING, children: [string, bob], visibleProperty });
  accelerationProperty.link((acceleration) => {
    plumbLine.rotation = Math.atan2(acceleration, GRAVITY);
  });
  return plumbLine;
}

export function createCarriageNode(
  accelerationProperty: TReadOnlyProperty<number>,
  isPlumbLineVisibleProperty: TReadOnlyProperty<boolean>,
): Node {
  const wheels = [-0.36, -0.24, 0.24, 0.36].map(
    (fraction) =>
      new Circle(WHEEL_RADIUS, {
        x: fraction * WIDTH,
        y: BALL_RADIUS + WALL_WIDTH + WHEEL_RADIUS,
        fill: NonInertialReferenceFramesColors.carriageColorProperty,
      }),
  );
  const holderY = TRAIN_TRANSFORM.modelToViewY(DROP_HEIGHT) - BALL_RADIUS;
  return new Node({
    children: [
      ...wheels,
      new Rectangle(-WIDTH / 2, CEILING, WIDTH, BALL_RADIUS - CEILING, {
        fill: NonInertialReferenceFramesColors.carriageInteriorColorProperty,
        opacity: 0.85,
      }),
      new Rectangle(
        -(WIDTH + WALL_WIDTH) / 2,
        CEILING - WALL_WIDTH / 2,
        WIDTH + WALL_WIDTH,
        BALL_RADIUS - CEILING + WALL_WIDTH,
        { cornerRadius: 5, stroke: NonInertialReferenceFramesColors.carriageColorProperty, lineWidth: WALL_WIDTH },
      ),
      // What held the ball, and the point on the floor right below it.
      new Line(0, CEILING, 0, holderY, {
        stroke: NonInertialReferenceFramesColors.carriageColorProperty,
        lineWidth: 5,
      }),
      new Line(0, holderY, 0, BALL_RADIUS, {
        stroke: NonInertialReferenceFramesColors.carriageColorProperty,
        lineDash: [3, 5],
      }),
      createPlumbLine(accelerationProperty, isPlumbLineVisibleProperty),
    ],
  });
}

/** Posts along the platform, with the rails. */
export function createPlatformNode(): Node {
  const posts = new Shape();
  for (let i = -POST_COUNT; i <= POST_COUNT; i++) {
    posts.rect(i * POST_SPACING - 3, CEILING + 20, 6, RAIL_DEPTH - CEILING - 20);
  }
  const reach = POST_COUNT * POST_SPACING;
  return new Node({
    children: [
      new Path(posts, { fill: NonInertialReferenceFramesColors.sceneryColorProperty }),
      new Line(-reach, RAIL_DEPTH, reach, RAIL_DEPTH, {
        stroke: NonInertialReferenceFramesColors.graphAxisColorProperty,
        lineWidth: 2,
      }),
    ],
  });
}

/** Moves a node sideways by a distance in meters that changes with time. */
export function linkShift(node: Node, dependencies: TReadOnlyProperty<unknown>[], getShift: () => number): void {
  Multilink.multilinkAny(dependencies, () => {
    node.x = TRAIN_TRANSFORM.modelToViewDeltaX(getShift());
  });
}

/**
 * NonInertialReferenceFramesScreenIcons.ts
 *
 * Programmatic home-screen / navigation-bar icons for each screen, drawn on the
 * standard 548 × 373 canvas with NonInertialReferenceFramesColors.
 */

import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { Circle, Line, Node, Path, Rectangle } from "scenerystack/scenery";
import { ScreenIcon } from "scenerystack/sim";
import NonInertialReferenceFramesColors from "../NonInertialReferenceFramesColors.js";

const W = 548;
const H = 373;
const CENTER = new Vector2(W / 2, H / 2);
const DISK_RADIUS = 165;
const PATH_WIDTH = 14;

const colors = NonInertialReferenceFramesColors;

function iconFrom(...children: Node[]): ScreenIcon {
  const background = new Rectangle(0, 0, W, H, { fill: colors.backgroundColorProperty });
  return new ScreenIcon(new Node({ children: [background, ...children], clipArea: Shape.rect(0, 0, W, H) }), {
    maxIconWidthProportion: 1,
    maxIconHeightProportion: 1,
    fill: colors.backgroundColorProperty,
  });
}

function disk(): Node {
  const stripes = new Shape();
  for (let i = 0; i < 8; i += 2) {
    stripes
      .moveTo(0, 0)
      .arc(0, 0, DISK_RADIUS, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4)
      .close();
  }
  return new Node({
    translation: CENTER,
    children: [
      new Circle(DISK_RADIUS, { fill: colors.diskColorProperty, stroke: colors.graphAxisColorProperty, lineWidth: 6 }),
      new Path(stripes, { fill: colors.diskStripeColorProperty }),
    ],
  });
}

/** The path of a puck launched to the right from a start, bent by a steady turn. */
function curve(start: Vector2, length: number, turn: number): Vector2[] {
  const points: Vector2[] = [];
  for (let fraction = 0; fraction <= 1; fraction += 0.05) {
    points.push(start.plus(Vector2.createPolar(length * fraction, turn * fraction)));
  }
  return points;
}

function pathThrough(points: readonly Vector2[], stroke: typeof colors.moverColorProperty): Path {
  const shape = new Shape();
  points.forEach((point, i) => {
    if (i === 0) {
      shape.moveToPoint(point);
    } else {
      shape.lineToPoint(point);
    }
  });
  return new Path(shape, { stroke, lineWidth: PATH_WIDTH, lineCap: "round", lineJoin: "round" });
}

function ball(translation: Vector2): Circle {
  return new Circle(24, {
    translation,
    fill: colors.moverColorProperty,
    stroke: colors.markerOutlineColorProperty,
    lineWidth: 5,
  });
}

export function createTrainIcon(): ScreenIcon {
  const release = new Vector2(310, 95);
  const landing = new Vector2(220, 258);
  return iconFrom(
    new Rectangle(60, 45, 428, 243, {
      cornerRadius: 18,
      fill: colors.carriageInteriorColorProperty,
      stroke: colors.carriageColorProperty,
      lineWidth: 14,
    }),
    ...[130, 200, 348, 418].map((x) => new Circle(26, { x, y: 320, fill: colors.carriageColorProperty })),
    new Line(release.x, release.y, release.x, 280, {
      stroke: colors.carriageColorProperty,
      lineWidth: 6,
      lineDash: [12, 14],
    }),
    pathThrough([release, landing], colors.movingFrameColorProperty),
    ball(landing),
  );
}

export function createTurntableIcon(): ScreenIcon {
  const points = curve(CENTER, 135, 1.4);
  return iconFrom(
    disk(),
    pathThrough([CENTER, CENTER.plusXY(150, 0)], colors.groundFrameColorProperty),
    pathThrough(points, colors.movingFrameColorProperty),
    ball(CENTER.plus(Vector2.createPolar(135, 1.4))),
  );
}

export function createTargetIcon(): ScreenIcon {
  const start = CENTER.plusXY(-120, 20);
  const receiver = CENTER.plusXY(95, -60);
  const shape = new Shape().moveToPoint(start).quadraticCurveTo(CENTER.x + 10, CENTER.y - 130, receiver.x, receiver.y);
  return iconFrom(
    disk(),
    new Circle(38, { translation: receiver, stroke: colors.receiverColorProperty, lineWidth: 13 }),
    new Path(shape, {
      stroke: colors.predictionColorProperty,
      lineWidth: PATH_WIDTH,
      lineDash: [30, 20],
    }),
    ball(start),
  );
}

/**
 * motionNodes.ts
 *
 * The ball or puck, the trail it leaves, the forces on it, and a legend that names
 * those forces.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import type { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Circle, type Color, HBox, Line, Node, Path, VBox } from "scenerystack/scenery";
import { ArrowNode } from "scenerystack/scenery-phet";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { FONTS } from "../../NonInertialReferenceFramesConstants.js";
import { NonInertialReferenceFramesPanel } from "../NonInertialReferenceFramesPanel.js";
import { createText } from "./createText.js";

const MOVER_RADIUS = 7;
const TRAIL_STEP = 0.02;
const DOT_RADIUS = 2.6;
/** Arrows shorter than this are not drawn. */
const MIN_ARROW_LENGTH = 3;

type ColorProperty = TReadOnlyProperty<Color>;
type VectorAt = (time: number) => Vector2;

/** The shape of a path from the start until the given time. */
export function pathShape(positionAt: VectorAt, end: number, transform: ModelViewTransform2): Shape {
  const shape = new Shape().moveToPoint(transform.modelToViewPosition(positionAt(0)));
  const count = Math.ceil(end / TRAIL_STEP);
  for (let i = 1; i <= count; i++) {
    shape.lineToPoint(transform.modelToViewPosition(positionAt((i * end) / count)));
  }
  return shape;
}

export function createMoverNode(
  positionAtProperty: TReadOnlyProperty<VectorAt>,
  timeProperty: TReadOnlyProperty<number>,
  transform: ModelViewTransform2,
): Circle {
  const mover = new Circle(MOVER_RADIUS, {
    fill: NonInertialReferenceFramesColors.moverColorProperty,
    stroke: NonInertialReferenceFramesColors.markerOutlineColorProperty,
    lineWidth: 2,
  });
  Multilink.multilink([positionAtProperty, timeProperty], (positionAt, time) => {
    mover.translation = transform.modelToViewPosition(positionAt(time));
  });
  return mover;
}

/** The path so far, with dots at equal intervals so that views can be compared moment by moment. */
export function createTrailNode(
  positionAtProperty: TReadOnlyProperty<VectorAt>,
  timeProperty: TReadOnlyProperty<number>,
  transform: ModelViewTransform2,
  color: ColorProperty,
  dotInterval: number,
): Node {
  const line = new Path(null, { stroke: color, lineWidth: 2.5, lineJoin: "round" });
  const dots = new Path(null, { fill: color });
  Multilink.multilink([positionAtProperty, timeProperty], (positionAt, time) => {
    line.shape = pathShape(positionAt, time, transform);
    const dotShape = new Shape();
    for (let i = 0; i * dotInterval <= time; i++) {
      const center = transform.modelToViewPosition(positionAt(i * dotInterval));
      dotShape.moveToPoint(center.plusXY(DOT_RADIUS, 0)).circle(center, DOT_RADIUS);
    }
    dots.shape = dotShape;
  });
  return new Node({ children: [line, dots] });
}

/**
 * An arrow for a force, with its tail on the ball or puck.
 * @param scale - length for each m/s² of force per kilogram (pixels)
 */
export function createForceArrow(
  positionAtProperty: TReadOnlyProperty<VectorAt>,
  forceAtProperty: TReadOnlyProperty<VectorAt>,
  timeProperty: TReadOnlyProperty<number>,
  transform: ModelViewTransform2,
  color: ColorProperty,
  scale: number,
): Node {
  const arrow = new ArrowNode(0, 0, 0, 1, {
    fill: color,
    stroke: null,
    headWidth: 11,
    headHeight: 9,
    tailWidth: 3.5,
    isHeadDynamic: true,
  });
  Multilink.multilink([positionAtProperty, forceAtProperty, timeProperty], (positionAt, forceAt, time) => {
    const force = forceAt(time).timesScalar(scale);
    arrow.visible = force.magnitude >= MIN_ARROW_LENGTH;
    if (arrow.visible) {
      const tail = transform.modelToViewPosition(positionAt(time));
      arrow.setTailAndTip(tail.x, tail.y, tail.x + force.x, tail.y - force.y);
    }
  });
  return new Node({ children: [arrow], pickable: false });
}

export function createLegend(
  entries: ReadonlyArray<{ name: TReadOnlyProperty<string>; color: ColorProperty }>,
  visibleProperty: TReadOnlyProperty<boolean>,
  maxTextWidth: number,
): Node {
  const names = new VBox({
    align: "left",
    spacing: 2,
    children: entries.map(
      ({ name, color }) =>
        new HBox({
          spacing: 5,
          children: [
            new Line(0, 0, 14, 0, { stroke: color, lineWidth: 3.5 }),
            createText(name, maxTextWidth, { font: FONTS.SMALL }),
          ],
        }),
    ),
  });
  // An opaque background keeps the names readable over whatever passes behind them.
  return new NonInertialReferenceFramesPanel(names, {
    fill: NonInertialReferenceFramesColors.windowBackgroundColorProperty,
    stroke: null,
    xMargin: 3,
    yMargin: 2,
    visibleProperty,
  });
}

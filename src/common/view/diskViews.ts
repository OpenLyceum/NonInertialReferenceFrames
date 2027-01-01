/**
 * diskViews.ts
 *
 * The turntable seen from the ground and from the turntable itself, side by side
 * at the same scale. In one view the turntable turns; in the other, the ground does.
 */

import { Multilink, type TReadOnlyProperty } from "scenerystack/axon";
import { Vector2 } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { ModelViewTransform2 } from "scenerystack/phetcommon";
import { Circle, Node, Path } from "scenerystack/scenery";
import { StringManager } from "../../i18n/StringManager.js";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { DISK_RADIUS, PLAY_AREA_WIDTH } from "../../NonInertialReferenceFramesConstants.js";
import type { PuckSlide } from "../model/PuckSlide.js";
import { WindowNode } from "./WindowNode.js";

const GAP = 12;
const SIZE = (PLAY_AREA_WIDTH - GAP) / 2;
const SCALE = 78;
const DISK_VIEW_RADIUS = DISK_RADIUS * SCALE;
const SECTORS = 8;
const GROUND_MARKS = 12;

/** Maps model positions to a view whose origin is the center of the turntable. */
export const DISK_TRANSFORM = ModelViewTransform2.createSinglePointScaleInvertedYMapping(
  Vector2.ZERO,
  Vector2.ZERO,
  SCALE,
);

/** Seconds between the dots of a trail on the turntable. */
export const SLIDE_DOT_INTERVAL = 0.2;

function createDisk(): Node {
  const stripes = new Shape();
  const sectorAngle = (2 * Math.PI) / SECTORS;
  for (let i = 0; i < SECTORS; i += 2) {
    stripes
      .moveTo(0, 0)
      .arc(0, 0, DISK_VIEW_RADIUS, i * sectorAngle, (i + 1) * sectorAngle)
      .close();
  }
  return new Node({
    children: [
      new Circle(DISK_VIEW_RADIUS, { fill: NonInertialReferenceFramesColors.diskColorProperty }),
      new Path(stripes, { fill: NonInertialReferenceFramesColors.diskStripeColorProperty }),
      new Circle(DISK_VIEW_RADIUS, { stroke: NonInertialReferenceFramesColors.graphAxisColorProperty }),
      new Circle(2.5, { fill: NonInertialReferenceFramesColors.graphAxisColorProperty }),
    ],
  });
}

/** Posts on the ground around the turntable. One is larger, so that turning can be followed. */
function createGroundMarks(): Node {
  const radius = DISK_VIEW_RADIUS + 13;
  const marks = new Node();
  for (let i = 0; i < GROUND_MARKS; i++) {
    marks.addChild(
      new Circle(i === 0 ? 6 : 3, {
        translation: Vector2.createPolar(radius, (i * 2 * Math.PI) / GROUND_MARKS),
        fill: NonInertialReferenceFramesColors.sceneryColorProperty,
      }),
    );
  }
  return marks;
}

export type DiskViewsSpec = {
  readonly slideProperty: TReadOnlyProperty<PuckSlide>;
  readonly timeProperty: TReadOnlyProperty<number>;
  /** Creates things that turn with the turntable. Called once for each view. */
  readonly createDiskContents: (isGroundView: boolean) => Node[];
  readonly groundContents: Node[];
  readonly diskContents: Node[];
  /** Drawn over the frame of the view from the turntable, and not clipped. */
  readonly diskOverlay?: Node[];
  readonly groundLegend?: Node;
  readonly diskLegend?: Node;
};

export function createDiskViews(spec: DiskViewsSpec): Node[] {
  const strings = StringManager.getInstance().getCommonStrings();
  const turningDisk = new Node({ children: [createDisk(), ...spec.createDiskContents(true)] });
  const turningGround = createGroundMarks();
  Multilink.multilink([spec.slideProperty, spec.timeProperty], (slide, time) => {
    // View angles are clockwise.
    turningDisk.rotation = -slide.diskAngleAt(time);
    turningGround.rotation = slide.diskAngleAt(time);
  });
  const shared = { width: SIZE, height: SIZE, originX: SIZE / 2, originY: SIZE / 2 };
  const groundView = new WindowNode({
    ...shared,
    title: strings.seenFromGroundStringProperty,
    color: NonInertialReferenceFramesColors.groundFrameColorProperty,
    contents: [createGroundMarks(), turningDisk, ...spec.groundContents],
    ...(spec.groundLegend ? { legend: spec.groundLegend } : {}),
  });
  const diskView = new WindowNode({
    ...shared,
    title: strings.seenFromTurntableStringProperty,
    color: NonInertialReferenceFramesColors.movingFrameColorProperty,
    contents: [turningGround, createDisk(), ...spec.createDiskContents(false), ...spec.diskContents],
    ...(spec.diskOverlay ? { overlay: spec.diskOverlay } : {}),
    ...(spec.diskLegend ? { legend: spec.diskLegend } : {}),
  });
  diskView.x = SIZE + GAP;
  return [groundView, diskView];
}

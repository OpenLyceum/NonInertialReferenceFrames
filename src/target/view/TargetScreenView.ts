/**
 * TargetScreenView.ts
 *
 * A throw from one person on the turntable to another, seen from the ground and
 * from the turntable, with a predicted path.
 */

import { DerivedProperty, Property, type TReadOnlyProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import { StringUtils } from "scenerystack/phetcommon";
import { Circle, Node, Path, Rectangle } from "scenerystack/scenery";
import type { ScreenViewOptions } from "scenerystack/sim";
import { DragPointNode } from "../../common/view/DragPointNode.js";
import { describePuckPlace } from "../../common/view/describePuck.js";
import { createDiskViews, DISK_TRANSFORM, SLIDE_DOT_INTERVAL } from "../../common/view/diskViews.js";
import { FramesScreenView } from "../../common/view/FramesScreenView.js";
import { formatSigned } from "../../common/view/formatSigned.js";
import { createLegend, createMoverNode, createTrailNode, pathShape } from "../../common/view/motionNodes.js";
import { StringManager } from "../../i18n/StringManager.js";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import {
  CATCH_RADIUS,
  DISK_RADIUS,
  RECEIVER_BOUNDS,
  THROWER_POSITION,
} from "../../NonInertialReferenceFramesConstants.js";
import type { PredictedPath } from "../model/PredictedPath.js";
import type { TargetModel } from "../model/TargetModel.js";
import { TargetControlPanel } from "./TargetControlPanel.js";
import { TargetScreenSummaryContent } from "./TargetScreenSummaryContent.js";
import { createOutcomeProperty, createPredictionTextProperty } from "./targetDescriptions.js";

const THROWER_SIZE = 18;

/** A ring as wide as the receiver's reach, with a dot in the middle. */
function createReceiverMarker(): Node {
  const color = NonInertialReferenceFramesColors.receiverColorProperty;
  return new Node({
    children: [
      new Circle(DISK_TRANSFORM.modelToViewDeltaX(CATCH_RADIUS), {
        fill: NonInertialReferenceFramesColors.windowBackgroundColorProperty,
        stroke: color,
        lineWidth: 3,
      }),
      new Circle(4, { fill: color }),
    ],
  });
}

function createThrowerMarker(): Rectangle {
  return new Rectangle(-THROWER_SIZE / 2, -THROWER_SIZE / 2, THROWER_SIZE, THROWER_SIZE, {
    cornerRadius: 4,
    fill: NonInertialReferenceFramesColors.throwerColorProperty,
    stroke: NonInertialReferenceFramesColors.markerOutlineColorProperty,
    translation: DISK_TRANSFORM.modelToViewPosition(THROWER_POSITION),
  });
}

function createPredictedPathNode(pathProperty: TReadOnlyProperty<PredictedPath>): Path {
  const radius = DISK_TRANSFORM.modelToViewDeltaX(DISK_RADIUS);
  const node = new Path(null, {
    stroke: NonInertialReferenceFramesColors.predictionColorProperty,
    lineWidth: 2.5,
    lineDash: [7, 5],
    clipArea: Shape.circle(0, 0, radius),
  });
  pathProperty.link((path) => {
    node.shape = pathShape((time) => path.positionAt(time), path.exitTime, DISK_TRANSFORM);
  });
  return node;
}

export type TargetScreenViewOptions = ScreenViewOptions;

export class TargetScreenView extends FramesScreenView {
  public constructor(model: TargetModel, providedOptions?: TargetScreenViewOptions) {
    const strings = StringManager.getInstance().getTargetStrings();
    const a11y = StringManager.getInstance().getTargetA11yStrings();
    const { throwProperty, predictedPathProperty, receiverProperty, clock } = model;
    const { timeProperty } = clock.timer;
    const colors = NonInertialReferenceFramesColors;

    const slideProperty = new DerivedProperty([throwProperty], (attempt) => attempt.slide);
    const groundPositionProperty = new DerivedProperty(
      [slideProperty],
      (slide) => (time: number) => slide.groundPositionAt(time),
    );
    const diskPositionProperty = new DerivedProperty(
      [slideProperty],
      (slide) => (time: number) => slide.diskPositionAt(time),
    );
    const outcomeProperty = createOutcomeProperty(model);
    const predictionTextProperty = createPredictionTextProperty(model);

    const receiver = new DragPointNode({
      positionProperty: receiverProperty,
      bounds: RECEIVER_BOUNDS,
      transform: DISK_TRANSFORM,
      marker: createReceiverMarker(),
      accessibleName: strings.receiverStringProperty,
      helpText: a11y.controls.receiverHelpStringProperty,
      createMovedResponse: () => {
        const moved = StringUtils.fillIn(a11y.responses.receiverMovedPatternStringProperty.value, {
          x: formatSigned(receiverProperty.value.x, 2),
          y: formatSigned(receiverProperty.value.y, 2),
        });
        return `${moved} ${predictionTextProperty.value}`;
      },
    });

    const windows = createDiskViews({
      slideProperty,
      timeProperty,
      createDiskContents: (isGroundView) => {
        if (!isGroundView) {
          return [createThrowerMarker()];
        }
        const turningReceiver = createReceiverMarker();
        receiverProperty.link((position) => {
          turningReceiver.translation = DISK_TRANSFORM.modelToViewPosition(position);
        });
        return [createThrowerMarker(), turningReceiver];
      },
      groundContents: [
        createTrailNode(
          groundPositionProperty,
          timeProperty,
          DISK_TRANSFORM,
          colors.groundFrameColorProperty,
          SLIDE_DOT_INTERVAL,
        ),
        createMoverNode(groundPositionProperty, timeProperty, DISK_TRANSFORM),
      ],
      diskContents: [createPredictedPathNode(predictedPathProperty)],
      diskOverlay: [
        receiver,
        new Node({
          pickable: false,
          children: [
            createTrailNode(
              diskPositionProperty,
              timeProperty,
              DISK_TRANSFORM,
              colors.movingFrameColorProperty,
              SLIDE_DOT_INTERVAL,
            ),
            createMoverNode(diskPositionProperty, timeProperty, DISK_TRANSFORM),
          ],
        }),
      ],
      diskLegend: createLegend(
        [
          { name: strings.throwerStringProperty, color: colors.throwerColorProperty },
          { name: strings.receiverStringProperty, color: colors.receiverColorProperty },
          { name: strings.predictedPathStringProperty, color: colors.predictionColorProperty },
        ],
        new Property(true),
        70,
      ),
    });

    const gapAtProperty = new DerivedProperty(
      [slideProperty, predictedPathProperty],
      (slide, path) => (time: number) => path.positionAt(time).distance(slide.diskPositionAt(time)),
    );

    super(
      model,
      {
        windows,
        handles: [receiver],
        graph: {
          title: strings.graphTitleStringProperty,
          series: [{ color: colors.predictionColorProperty, valueAtProperty: gapAtProperty }],
          durationProperty: new DerivedProperty([throwProperty], (attempt) => attempt.duration),
          valueAxisProperty: new Property({ range: new Range(0, 2), tick: 0.5 }),
        },
        createPlacesResponse: () => describePuckPlace(slideProperty.value, timeProperty.value),
        createFinishedResponse: () => outcomeProperty.value,
        controlPanel: new TargetControlPanel(model, outcomeProperty, predictionTextProperty),
      },
      optionize<TargetScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new TargetScreenSummaryContent(model, outcomeProperty, predictionTextProperty) },
        providedOptions,
      ),
    );
  }
}

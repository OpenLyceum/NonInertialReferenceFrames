/**
 * TrainScreenView.ts
 *
 * A ball falls inside a train, seen from the platform and from the train.
 */

import { DerivedProperty, Property } from "scenerystack/axon";
import { Range, Vector2 } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { FramesScreenView } from "../../common/view/FramesScreenView.js";
import { createForceArrow, createLegend, createMoverNode, createTrailNode } from "../../common/view/motionNodes.js";
import { WindowNode } from "../../common/view/WindowNode.js";
import { StringManager } from "../../i18n/StringManager.js";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { GRAVITY, PLAY_AREA_WIDTH, TITLE_HEIGHT } from "../../NonInertialReferenceFramesConstants.js";
import type { TrainModel } from "../model/TrainModel.js";
import { createCarriageNode, createPlatformNode, linkShift, RAIL_DEPTH, TRAIN_TRANSFORM } from "./carriageNodes.js";
import { TrainControlPanel } from "./TrainControlPanel.js";
import { TrainScreenSummaryContent } from "./TrainScreenSummaryContent.js";
import { createVerdictProperty, describeBallPlace } from "./trainDescriptions.js";

const WINDOW_HEIGHT = 167;
const WINDOW_GAP = 8;
/** Place of the release in the platform view, leaving room for the train to move forward (pixels). */
const PLATFORM_ORIGIN_X = 210;
const DOT_INTERVAL = 0.1;
const FORCE_SCALE = 4;

export type TrainScreenViewOptions = ScreenViewOptions;

export class TrainScreenView extends FramesScreenView {
  public constructor(model: TrainModel, providedOptions?: TrainScreenViewOptions) {
    const strings = StringManager.getInstance().getTrainStrings();
    const { dropProperty, accelerationProperty, clock } = model;
    const { timeProperty } = clock.timer;
    const colors = NonInertialReferenceFramesColors;

    const platformPositionProperty = new DerivedProperty(
      [dropProperty],
      (drop) => (time: number) => drop.platformPositionAt(time),
    );
    const carriagePositionProperty = new DerivedProperty(
      [dropProperty],
      (drop) => (time: number) => drop.carriagePositionAt(time),
    );
    const gravityProperty = new DerivedProperty([dropProperty], () => () => new Vector2(0, -GRAVITY));
    const inertialForceProperty = new DerivedProperty(
      [dropProperty],
      (drop) => () => new Vector2(-drop.acceleration, 0),
    );

    const movingCarriage = createCarriageNode(accelerationProperty, model.showPlumbLineProperty);
    const movingPlatform = createPlatformNode();
    const getShift = () => dropProperty.value.carriageShiftAt(timeProperty.value);
    linkShift(movingCarriage, [dropProperty, timeProperty], getShift);
    linkShift(movingPlatform, [dropProperty, timeProperty], () => -getShift());

    const createMotion = (
      positionProperty: typeof platformPositionProperty,
      color: typeof colors.groundFrameColorProperty,
    ) => [
      createTrailNode(positionProperty, timeProperty, TRAIN_TRANSFORM, color, DOT_INTERVAL),
      createMoverNode(positionProperty, timeProperty, TRAIN_TRANSFORM),
    ];
    const createArrow = (
      positionProperty: typeof platformPositionProperty,
      forceProperty: typeof gravityProperty,
      color: typeof colors.gravityColorProperty,
    ) => {
      const arrow = createForceArrow(
        positionProperty,
        forceProperty,
        timeProperty,
        TRAIN_TRANSFORM,
        color,
        FORCE_SCALE,
      );
      arrow.visibleProperty = model.showForcesProperty;
      return arrow;
    };
    const gravityEntry = { name: strings.gravityStringProperty, color: colors.gravityColorProperty };
    const shared = { width: PLAY_AREA_WIDTH, height: WINDOW_HEIGHT, originY: WINDOW_HEIGHT - RAIL_DEPTH - 2 };

    const platformView = new WindowNode({
      ...shared,
      title: strings.seenFromPlatformStringProperty,
      color: colors.groundFrameColorProperty,
      originX: PLATFORM_ORIGIN_X,
      contents: [
        createPlatformNode(),
        movingCarriage,
        ...createMotion(platformPositionProperty, colors.groundFrameColorProperty),
      ],
      overlay: [createArrow(platformPositionProperty, gravityProperty, colors.gravityColorProperty)],
      legend: createLegend([gravityEntry], model.showForcesProperty, 60),
    });
    const trainView = new WindowNode({
      ...shared,
      title: strings.seenFromTrainStringProperty,
      color: colors.movingFrameColorProperty,
      originX: PLAY_AREA_WIDTH / 2,
      contents: [
        movingPlatform,
        createCarriageNode(accelerationProperty, model.showPlumbLineProperty),
        ...createMotion(carriagePositionProperty, colors.movingFrameColorProperty),
      ],
      overlay: [
        createArrow(carriagePositionProperty, gravityProperty, colors.gravityColorProperty),
        createArrow(carriagePositionProperty, inertialForceProperty, colors.inertialForceColorProperty),
      ],
      legend: createLegend(
        [gravityEntry, { name: strings.inertialForceStringProperty, color: colors.inertialForceColorProperty }],
        model.showForcesProperty,
        130,
      ),
    });
    trainView.y = TITLE_HEIGHT + WINDOW_HEIGHT + WINDOW_GAP;

    const verdictProperty = createVerdictProperty(model);
    super(
      model,
      {
        windows: [platformView, trainView],
        graph: {
          title: strings.graphTitleStringProperty,
          series: [
            {
              name: strings.platformStringProperty,
              color: colors.groundFrameColorProperty,
              valueAtProperty: new DerivedProperty([dropProperty], (drop) => () => drop.trainSpeed),
            },
            {
              name: strings.trainStringProperty,
              color: colors.movingFrameColorProperty,
              valueAtProperty: new DerivedProperty(
                [dropProperty],
                (drop) => (time: number) => drop.carriageForwardVelocityAt(time),
              ),
            },
          ],
          durationProperty: new DerivedProperty([dropProperty], (drop) => drop.duration),
          valueAxisProperty: new Property({ range: new Range(-4, 8), tick: 4 }),
        },
        createPlacesResponse: () => describeBallPlace(model),
        createFinishedResponse: () => verdictProperty.value,
        controlPanel: new TrainControlPanel(model, verdictProperty),
      },
      optionize<TrainScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new TrainScreenSummaryContent(model) },
        providedOptions,
      ),
    );
  }
}

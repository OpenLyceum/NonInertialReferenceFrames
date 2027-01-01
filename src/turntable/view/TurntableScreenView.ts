/**
 * TurntableScreenView.ts
 *
 * A puck slides across a turntable, seen from the ground and from the turntable.
 */

import { DerivedProperty } from "scenerystack/axon";
import { Range } from "scenerystack/dot";
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenViewOptions } from "scenerystack/sim";
import { createText } from "../../common/view/createText.js";
import { describePuckPlace } from "../../common/view/describePuck.js";
import { createDiskViews, DISK_TRANSFORM, SLIDE_DOT_INTERVAL } from "../../common/view/diskViews.js";
import { FramesScreenView } from "../../common/view/FramesScreenView.js";
import { createForceArrow, createLegend, createMoverNode, createTrailNode } from "../../common/view/motionNodes.js";
import { StringManager } from "../../i18n/StringManager.js";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { FONTS } from "../../NonInertialReferenceFramesConstants.js";
import type { TurntableModel } from "../model/TurntableModel.js";
import { TurntableControlPanel } from "./TurntableControlPanel.js";
import { TurntableScreenSummaryContent } from "./TurntableScreenSummaryContent.js";
import { createVerdictProperty } from "./turntableDescriptions.js";

const FORCE_SCALE = 8;
const LEGEND_TEXT_WIDTH = 130;
const LOW_SPEED_AXIS = { range: new Range(0, 4), tick: 1 };
const HIGH_SPEED_AXIS = { range: new Range(0, 10), tick: 5 };

export type TurntableScreenViewOptions = ScreenViewOptions;

export class TurntableScreenView extends FramesScreenView {
  public constructor(model: TurntableModel, providedOptions?: TurntableScreenViewOptions) {
    const strings = StringManager.getInstance().getTurntableStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { slideProperty, clock, showForcesProperty } = model;
    const { timeProperty } = clock.timer;
    const colors = NonInertialReferenceFramesColors;

    const groundPositionProperty = new DerivedProperty(
      [slideProperty],
      (slide) => (time: number) => slide.groundPositionAt(time),
    );
    const diskPositionProperty = new DerivedProperty(
      [slideProperty],
      (slide) => (time: number) => slide.diskPositionAt(time),
    );
    const centrifugalProperty = new DerivedProperty(
      [slideProperty],
      (slide) => (time: number) => slide.centrifugalAt(time),
    );
    const coriolisProperty = new DerivedProperty([slideProperty], (slide) => (time: number) => slide.coriolisAt(time));

    const createTrail = (positionProperty: typeof diskPositionProperty, color: typeof colors.diskColorProperty) =>
      createTrailNode(positionProperty, timeProperty, DISK_TRANSFORM, color, SLIDE_DOT_INTERVAL);
    const createArrow = (forceProperty: typeof centrifugalProperty, color: typeof colors.diskColorProperty) => {
      const arrow = createForceArrow(
        diskPositionProperty,
        forceProperty,
        timeProperty,
        DISK_TRANSFORM,
        color,
        FORCE_SCALE,
      );
      arrow.visibleProperty = showForcesProperty;
      return arrow;
    };

    const windows = createDiskViews({
      slideProperty,
      timeProperty,
      createDiskContents: (isGroundView) => {
        if (!isGroundView) {
          return [];
        }
        const mark = createTrail(diskPositionProperty, colors.movingFrameColorProperty);
        mark.visibleProperty = model.showMarkProperty;
        return [mark];
      },
      groundContents: [
        createTrail(groundPositionProperty, colors.groundFrameColorProperty),
        createMoverNode(groundPositionProperty, timeProperty, DISK_TRANSFORM),
      ],
      diskContents: [
        createTrail(diskPositionProperty, colors.movingFrameColorProperty),
        createArrow(centrifugalProperty, colors.centrifugalColorProperty),
        createArrow(coriolisProperty, colors.coriolisColorProperty),
        createMoverNode(diskPositionProperty, timeProperty, DISK_TRANSFORM),
      ],
      groundLegend: createText(strings.noForceStringProperty, 2 * LEGEND_TEXT_WIDTH, {
        font: FONTS.SMALL,
        visibleProperty: showForcesProperty,
      }),
      diskLegend: createLegend(
        [
          { name: common.centrifugalStringProperty, color: colors.centrifugalColorProperty },
          { name: common.coriolisStringProperty, color: colors.coriolisColorProperty },
        ],
        showForcesProperty,
        LEGEND_TEXT_WIDTH,
      ),
    });

    const verdictProperty = createVerdictProperty(model);
    super(
      model,
      {
        windows,
        graph: {
          title: strings.graphTitleStringProperty,
          series: [
            {
              name: common.groundStringProperty,
              color: colors.groundFrameColorProperty,
              valueAtProperty: new DerivedProperty([slideProperty], (slide) => () => slide.groundVelocity.magnitude),
            },
            {
              name: common.turntableStringProperty,
              color: colors.movingFrameColorProperty,
              valueAtProperty: new DerivedProperty(
                [slideProperty],
                (slide) => (time: number) => slide.diskVelocityAt(time).magnitude,
              ),
            },
          ],
          durationProperty: new DerivedProperty([slideProperty], (slide) => slide.exitTime),
          valueAxisProperty: new DerivedProperty([slideProperty], (slide) => {
            // On the turntable the puck is fastest at one end of its path.
            const fastest = Math.max(
              slide.groundVelocity.magnitude,
              slide.launchVelocity.magnitude,
              slide.diskVelocityAt(slide.exitTime).magnitude,
            );
            return fastest <= LOW_SPEED_AXIS.range.max ? LOW_SPEED_AXIS : HIGH_SPEED_AXIS;
          }),
        },
        createPlacesResponse: () => describePuckPlace(slideProperty.value, timeProperty.value),
        createFinishedResponse: () => verdictProperty.value,
        controlPanel: new TurntableControlPanel(model, verdictProperty),
      },
      optionize<TurntableScreenViewOptions, EmptySelfOptions, ScreenViewOptions>()(
        { screenSummaryContent: new TurntableScreenSummaryContent(model) },
        providedOptions,
      ),
    );
  }
}

/**
 * TrainScreenSummaryContent.ts
 *
 * Screen summary for Train. The result is given only once the ball lands.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TrainModel } from "../model/TrainModel.js";
import { createVerdictProperty } from "./trainDescriptions.js";

export class TrainScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TrainModel) {
    const a11y = StringManager.getInstance().getTrainA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        acceleration: new DerivedProperty([model.accelerationProperty], (value) => formatSigned(value, 1)),
        speed: new DerivedProperty([model.speedProperty], (value) => formatSigned(value, 0)),
        state: new DerivedProperty(
          [
            model.clock.hasStartedProperty,
            model.clock.isOverProperty,
            createVerdictProperty(model),
            a11y.waitingStringProperty,
            a11y.fallingStringProperty,
          ],
          (hasStarted, isOver, verdict, waiting, falling) => (isOver ? verdict : hasStarted ? falling : waiting),
        ),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}

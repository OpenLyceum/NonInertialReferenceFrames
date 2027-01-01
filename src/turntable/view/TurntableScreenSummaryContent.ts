/**
 * TurntableScreenSummaryContent.ts
 *
 * Screen summary for Turntable. The result is given only once the puck leaves.
 */

import { DerivedProperty, PatternStringProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TurntableModel } from "../model/TurntableModel.js";
import { createVerdictProperty } from "./turntableDescriptions.js";

export class TurntableScreenSummaryContent extends ScreenSummaryContent {
  public constructor(model: TurntableModel) {
    const strings = StringManager.getInstance().getTurntableStrings();
    const common = StringManager.getInstance().getCommonA11yStrings();
    const a11y = StringManager.getInstance().getTurntableA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        rotation: new DerivedProperty([model.rotationProperty], (value) => formatSigned(value, 0)),
        speed: new DerivedProperty([model.speedProperty], (value) => toFixed(value, 1)),
        place: new DerivedProperty(
          [model.launchPlaceProperty, strings.centerStringProperty, strings.edgeStringProperty],
          (place, center, edge) => (place === "center" ? center : edge),
        ),
        state: new DerivedProperty(
          [
            model.clock.hasStartedProperty,
            model.clock.isOverProperty,
            createVerdictProperty(model),
            common.puckWaitingStringProperty,
            common.puckMovingStringProperty,
          ],
          (hasStarted, isOver, verdict, waiting, moving) => (isOver ? verdict : hasStarted ? moving : waiting),
        ),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}

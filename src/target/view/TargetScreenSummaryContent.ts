/**
 * TargetScreenSummaryContent.ts
 *
 * Screen summary for Target. It tells what the predicted path shows at any time,
 * but what the throw does only once it is over.
 */

import { DerivedProperty, PatternStringProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { ScreenSummaryContent } from "scenerystack/sim";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TargetModel } from "../model/TargetModel.js";

export class TargetScreenSummaryContent extends ScreenSummaryContent {
  public constructor(
    model: TargetModel,
    outcomeProperty: TReadOnlyProperty<string>,
    predictionTextProperty: TReadOnlyProperty<string>,
  ) {
    const common = StringManager.getInstance().getCommonA11yStrings();
    const a11y = StringManager.getInstance().getTargetA11yStrings();
    super({
      playAreaContent: a11y.screenSummary.playAreaStringProperty,
      controlAreaContent: a11y.screenSummary.controlAreaStringProperty,
      currentDetailsContent: new PatternStringProperty(a11y.currentDetailsPatternStringProperty, {
        rotation: new DerivedProperty([model.rotationProperty], (value) => formatSigned(value, 0)),
        aim: new DerivedProperty([model.aimProperty], (value) => formatSigned(value, 0)),
        speed: new DerivedProperty([model.speedProperty], (value) => toFixed(value, 1)),
        x: new DerivedProperty([model.receiverProperty], ({ x }) => formatSigned(x, 2)),
        y: new DerivedProperty([model.receiverProperty], ({ y }) => formatSigned(y, 2)),
        prediction: predictionTextProperty,
        state: new DerivedProperty(
          [
            model.clock.hasStartedProperty,
            model.clock.isOverProperty,
            outcomeProperty,
            common.puckWaitingStringProperty,
            common.puckMovingStringProperty,
          ],
          (hasStarted, isOver, outcome, waiting, moving) => (isOver ? outcome : hasStarted ? moving : waiting),
        ),
      }),
      interactionHintContent: a11y.screenSummary.interactionHintStringProperty,
    });
  }
}

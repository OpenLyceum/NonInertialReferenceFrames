/**
 * turntableDescriptions.ts
 *
 * Localized text about the result, shared by the panel, the spoken responses and
 * the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { TurntableModel } from "../model/TurntableModel.js";

/** The result and feedback on the prediction, or an empty string until the puck leaves. */
export function createVerdictProperty(model: TurntableModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getTurntableStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.clock.isOverProperty,
      model.veerProperty,
      model.slideProperty,
      common.correctStringProperty,
      common.incorrectStringProperty,
      strings.veersLeftPatternStringProperty,
      strings.veersRightPatternStringProperty,
      strings.goesStraightStringProperty,
    ],
    (submitted, isOver, veer, slide, correct, incorrect, left, right, straight) => {
      if (submitted === null || !isOver) {
        return "";
      }
      const result = StringUtils.fillIn({ left, right, straight }[veer], {
        speed: toFixed(slide.groundVelocity.magnitude, 2),
      });
      return `${submitted === veer ? correct : incorrect} ${result}`;
    },
  );
}

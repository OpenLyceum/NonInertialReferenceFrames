/**
 * targetDescriptions.ts
 *
 * Localized text about the throw and the prediction, shared by the panel, the
 * spoken responses and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { StringManager } from "../../i18n/StringManager.js";
import type { TargetModel } from "../model/TargetModel.js";

/** Whether the throw was caught, and how well the prediction did; empty until the throw is over. */
export function createOutcomeProperty(model: TargetModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getTargetStrings();
  return new DerivedProperty(
    [
      model.clock.isOverProperty,
      model.throwProperty,
      model.countCentrifugalProperty,
      model.countCoriolisProperty,
      strings.caughtStringProperty,
      strings.missedPatternStringProperty,
      strings.matchedStringProperty,
      strings.leftOutBothStringProperty,
      strings.leftOutCentrifugalStringProperty,
      strings.leftOutCoriolisStringProperty,
      strings.atRestStringProperty,
    ],
    (
      isOver,
      attempt,
      centrifugal,
      coriolis,
      caught,
      missed,
      matched,
      leftOutBoth,
      leftOutCentrifugal,
      leftOutCoriolis,
      atRest,
    ) => {
      if (!isOver) {
        return "";
      }
      const result = attempt.isCaught
        ? caught
        : StringUtils.fillIn(missed, { distance: toFixed(attempt.closestApproach, 2) });
      let comparison = centrifugal ? leftOutCoriolis : leftOutBoth;
      if (attempt.slide.angularVelocity === 0) {
        comparison = atRest;
      } else if (coriolis) {
        comparison = centrifugal ? matched : leftOutCentrifugal;
      }
      return `${result} ${comparison}`;
    },
  );
}

/** How close the predicted path comes to the receiver, which is otherwise only visible. */
export function createPredictionTextProperty(model: TargetModel): TReadOnlyProperty<string> {
  return new DerivedProperty(
    [
      model.predictedPathProperty,
      model.throwProperty,
      StringManager.getInstance().getTargetA11yStrings().predictionDistancePatternStringProperty,
    ],
    (path, attempt, pattern) =>
      StringUtils.fillIn(pattern, { distance: toFixed(path.closestApproachTo(attempt.receiver), 2) }),
  );
}

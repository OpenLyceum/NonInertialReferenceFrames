/**
 * trainDescriptions.ts
 *
 * Localized text about the falling ball, shared by the panel, the spoken responses
 * and the screen summary.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import { toFixed } from "scenerystack/dot";
import { StringUtils } from "scenerystack/phetcommon";
import { formatSigned } from "../../common/view/formatSigned.js";
import { StringManager } from "../../i18n/StringManager.js";
import type { TrainModel } from "../model/TrainModel.js";

/** The result and feedback on the prediction, or an empty string until the ball lands. */
export function createVerdictProperty(model: TrainModel): TReadOnlyProperty<string> {
  const strings = StringManager.getInstance().getTrainStrings();
  const common = StringManager.getInstance().getCommonStrings();
  return new DerivedProperty(
    [
      model.prediction.submittedProperty,
      model.clock.isOverProperty,
      model.landingProperty,
      model.dropProperty,
      common.correctStringProperty,
      common.incorrectStringProperty,
      strings.landsBehindPatternStringProperty,
      strings.landsAheadPatternStringProperty,
      strings.landsBelowStringProperty,
    ],
    (submitted, isOver, landing, drop, correct, incorrect, behind, ahead, below) => {
      if (submitted === null || !isOver) {
        return "";
      }
      const pattern = { behind, ahead, below }[landing];
      const result = StringUtils.fillIn(pattern, {
        distance: toFixed(Math.abs(drop.landingOffset), 2),
        change: formatSigned(drop.acceleration * drop.duration, 1),
      });
      return `${submitted === landing ? correct : incorrect} ${result}`;
    },
  );
}

/** Where the ball is at the present time, in both frames. */
export function describeBallPlace(model: TrainModel): string {
  const time = model.clock.timer.timeProperty.value;
  const drop = model.dropProperty.value;
  const platformPosition = drop.platformPositionAt(time);
  return StringUtils.fillIn(StringManager.getInstance().getTrainA11yStrings().ballPlacePatternStringProperty.value, {
    height: toFixed(platformPosition.y, 2),
    platform: formatSigned(platformPosition.x, 2),
    train: formatSigned(drop.carriagePositionAt(time).x, 2),
  });
}

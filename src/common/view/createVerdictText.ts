/**
 * createVerdictText.ts
 *
 * Wrapped feedback text, colored by whether the answer was right.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import type { RichText } from "scenerystack/scenery";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { CONTROL_PANEL_WIDTH } from "../../NonInertialReferenceFramesConstants.js";
import { createStatusText } from "./createScreenControls.js";

const MAX_HEIGHT = 110;

export function createVerdictText(
  string: TReadOnlyProperty<string>,
  isCorrectProperty: TReadOnlyProperty<boolean>,
): RichText {
  const text = createStatusText(string, CONTROL_PANEL_WIDTH - 24, MAX_HEIGHT);
  isCorrectProperty.link((isCorrect) => {
    text.fill = isCorrect
      ? NonInertialReferenceFramesColors.successColorProperty
      : NonInertialReferenceFramesColors.warningColorProperty;
  });
  return text;
}

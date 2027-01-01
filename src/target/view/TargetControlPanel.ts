/**
 * TargetControlPanel.ts
 *
 * The rotation, the throw, the forces that the prediction includes, and the result.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { NonInertialReferenceFramesPanel } from "../../common/NonInertialReferenceFramesPanel.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import { createCheckbox, createHeading, createNumberControl, panelColumn } from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  AIM_RANGE,
  CONTROL_PANEL_WIDTH,
  TARGET_ROTATION_RANGE,
  TARGET_ROTATION_STEP,
  THROW_SPEED_RANGE,
  THROW_SPEED_STEP,
} from "../../NonInertialReferenceFramesConstants.js";
import type { TargetModel } from "../model/TargetModel.js";

export class TargetControlPanel extends NonInertialReferenceFramesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(
    model: TargetModel,
    outcomeProperty: TReadOnlyProperty<string>,
    predictionTextProperty: TReadOnlyProperty<string>,
  ) {
    const strings = StringManager.getInstance().getTargetStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls } = StringManager.getInstance().getTargetA11yStrings();
    const createResponse = () => predictionTextProperty.value;
    const rotationControl = createNumberControl({
      title: common.rotationStringProperty,
      property: model.rotationProperty,
      range: TARGET_ROTATION_RANGE,
      delta: TARGET_ROTATION_STEP,
      decimalPlaces: 0,
      valuePattern: common.rotationPatternStringProperty,
      helpText: StringManager.getInstance().getCommonA11yStrings().rotationHelpStringProperty,
      createResponse,
    });
    const aimControl = createNumberControl({
      title: strings.aimStringProperty,
      property: model.aimProperty,
      range: AIM_RANGE,
      delta: 1,
      keyboardStep: 5,
      decimalPlaces: 0,
      valuePattern: strings.aimPatternStringProperty,
      helpText: controls.aimHelpStringProperty,
      createResponse,
    });
    const speedControl = createNumberControl({
      title: strings.speedStringProperty,
      property: model.speedProperty,
      range: THROW_SPEED_RANGE,
      delta: THROW_SPEED_STEP,
      decimalPlaces: 1,
      valuePattern: common.speedPatternStringProperty,
      helpText: controls.speedHelpStringProperty,
      createResponse,
    });
    const centrifugalCheckbox = createCheckbox(
      model.countCentrifugalProperty,
      common.centrifugalStringProperty,
      controls.centrifugalHelpStringProperty,
      predictionTextProperty,
    );
    const coriolisCheckbox = createCheckbox(
      model.countCoriolisProperty,
      common.coriolisStringProperty,
      controls.coriolisHelpStringProperty,
      predictionTextProperty,
    );
    const textWidth = CONTROL_PANEL_WIDTH - 24;
    super(
      panelColumn([
        rotationControl,
        createStatusText(common.rotationNoteStringProperty, textWidth, 32),
        aimControl,
        createStatusText(strings.aimNoteStringProperty, textWidth, 50),
        speedControl,
        createHeading(strings.countedForcesStringProperty),
        centrifugalCheckbox,
        coriolisCheckbox,
        createStatusText(strings.instructionsStringProperty, textWidth, 50),
        createVerdictText(outcomeProperty, new DerivedProperty([model.throwProperty], (attempt) => attempt.isCaught)),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [rotationControl, aimControl, speedControl, centrifugalCheckbox, coriolisCheckbox];
  }
}

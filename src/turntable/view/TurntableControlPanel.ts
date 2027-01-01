/**
 * TurntableControlPanel.ts
 *
 * The rotation and launch, the prediction and its result, and display options.
 */

import { DerivedProperty, type TReadOnlyProperty } from "scenerystack/axon";
import type { Node } from "scenerystack/scenery";
import { NonInertialReferenceFramesPanel } from "../../common/NonInertialReferenceFramesPanel.js";
import { createStatusText } from "../../common/view/createScreenControls.js";
import { createVerdictText } from "../../common/view/createVerdictText.js";
import {
  createCheckbox,
  createHeading,
  createNumberControl,
  createRadioGroup,
  panelColumn,
} from "../../common/view/panelControls.js";
import { StringManager } from "../../i18n/StringManager.js";
import {
  CONTROL_PANEL_WIDTH,
  PUCK_SPEED_RANGE,
  PUCK_SPEED_STEP,
  ROTATION_RANGE,
  ROTATION_STEP,
} from "../../NonInertialReferenceFramesConstants.js";
import type { LaunchPlace, TurntableModel, Veer } from "../model/TurntableModel.js";

export class TurntableControlPanel extends NonInertialReferenceFramesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: TurntableModel, verdictProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getTurntableStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls } = StringManager.getInstance().getTurntableA11yStrings();
    const rotationControl = createNumberControl({
      title: common.rotationStringProperty,
      property: model.rotationProperty,
      range: ROTATION_RANGE,
      delta: ROTATION_STEP,
      decimalPlaces: 0,
      valuePattern: common.rotationPatternStringProperty,
      helpText: StringManager.getInstance().getCommonA11yStrings().rotationHelpStringProperty,
    });
    const speedControl = createNumberControl({
      title: strings.speedStringProperty,
      property: model.speedProperty,
      range: PUCK_SPEED_RANGE,
      delta: PUCK_SPEED_STEP,
      decimalPlaces: 1,
      valuePattern: common.speedPatternStringProperty,
      helpText: controls.speedHelpStringProperty,
    });
    const launchGroup = createRadioGroup<LaunchPlace>(
      model.launchPlaceProperty,
      [
        { value: "center", label: strings.centerStringProperty },
        { value: "edge", label: strings.edgeStringProperty },
      ],
      strings.launchFromStringProperty,
      controls.launchFromHelpStringProperty,
    );
    const predictionGroup = createRadioGroup<Veer>(
      model.prediction.choiceProperty,
      [
        { value: "left", label: strings.leftStringProperty },
        { value: "straight", label: strings.straightStringProperty },
        { value: "right", label: strings.rightStringProperty },
      ],
      strings.questionStringProperty,
      controls.questionHelpStringProperty,
    );
    const forcesCheckbox = createCheckbox(
      model.showForcesProperty,
      strings.showForcesStringProperty,
      controls.showForcesHelpStringProperty,
    );
    const markCheckbox = createCheckbox(
      model.showMarkProperty,
      strings.showMarkStringProperty,
      controls.showMarkHelpStringProperty,
    );
    const textWidth = CONTROL_PANEL_WIDTH - 24;
    super(
      panelColumn([
        rotationControl,
        createStatusText(common.rotationNoteStringProperty, textWidth, 32),
        speedControl,
        createHeading(strings.launchFromStringProperty),
        launchGroup,
        createHeading(strings.questionStringProperty),
        predictionGroup,
        createStatusText(strings.instructionsStringProperty, textWidth, 34),
        forcesCheckbox,
        markCheckbox,
        createVerdictText(
          verdictProperty,
          new DerivedProperty(
            [model.prediction.submittedProperty, model.veerProperty],
            (submitted, veer) => submitted === veer,
          ),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [rotationControl, speedControl, launchGroup, predictionGroup, forcesCheckbox, markCheckbox];
  }
}

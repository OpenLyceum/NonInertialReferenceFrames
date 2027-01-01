/**
 * TrainControlPanel.ts
 *
 * The train's motion, the prediction and its result, and display options.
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
  TRAIN_ACCELERATION_RANGE,
  TRAIN_SPEED_RANGE,
} from "../../NonInertialReferenceFramesConstants.js";
import type { Landing, TrainModel } from "../model/TrainModel.js";

export class TrainControlPanel extends NonInertialReferenceFramesPanel {
  /** Focusable controls in traversal order. */
  public readonly focusOrder: Node[];

  public constructor(model: TrainModel, verdictProperty: TReadOnlyProperty<string>) {
    const strings = StringManager.getInstance().getTrainStrings();
    const common = StringManager.getInstance().getCommonStrings();
    const { controls } = StringManager.getInstance().getTrainA11yStrings();
    const accelerationControl = createNumberControl({
      title: strings.accelerationStringProperty,
      property: model.accelerationProperty,
      range: TRAIN_ACCELERATION_RANGE,
      delta: 0.5,
      decimalPlaces: 1,
      valuePattern: strings.accelerationPatternStringProperty,
      helpText: controls.accelerationHelpStringProperty,
    });
    const speedControl = createNumberControl({
      title: strings.speedStringProperty,
      property: model.speedProperty,
      range: TRAIN_SPEED_RANGE,
      delta: 1,
      decimalPlaces: 0,
      valuePattern: common.speedPatternStringProperty,
      helpText: controls.speedHelpStringProperty,
    });
    const predictionGroup = createRadioGroup<Landing>(
      model.prediction.choiceProperty,
      [
        { value: "behind", label: strings.behindStringProperty },
        { value: "below", label: strings.belowStringProperty },
        { value: "ahead", label: strings.aheadStringProperty },
      ],
      strings.questionStringProperty,
      controls.questionHelpStringProperty,
    );
    const forcesCheckbox = createCheckbox(
      model.showForcesProperty,
      strings.showForcesStringProperty,
      controls.showForcesHelpStringProperty,
    );
    const plumbLineCheckbox = createCheckbox(
      model.showPlumbLineProperty,
      strings.showPlumbLineStringProperty,
      controls.showPlumbLineHelpStringProperty,
    );
    super(
      panelColumn([
        accelerationControl,
        speedControl,
        createHeading(strings.questionStringProperty),
        predictionGroup,
        createStatusText(strings.instructionsStringProperty, CONTROL_PANEL_WIDTH - 24, 50),
        forcesCheckbox,
        plumbLineCheckbox,
        createVerdictText(
          verdictProperty,
          new DerivedProperty(
            [model.prediction.submittedProperty, model.landingProperty],
            (submitted, landing) => submitted === landing,
          ),
        ),
      ]),
      { minWidth: CONTROL_PANEL_WIDTH, maxWidth: CONTROL_PANEL_WIDTH },
    );
    this.focusOrder = [accelerationControl, speedControl, predictionGroup, forcesCheckbox, plumbLineCheckbox];
  }
}

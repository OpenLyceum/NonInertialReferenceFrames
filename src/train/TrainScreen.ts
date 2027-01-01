/**
 * TrainScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTrainIcon() in src/common/NonInertialReferenceFramesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTrainIcon } from "../common/NonInertialReferenceFramesScreenIcons.js";
import NonInertialReferenceFramesColors from "../NonInertialReferenceFramesColors.js";
import { TrainModel } from "./model/TrainModel.js";
import { TrainKeyboardHelpContent } from "./view/TrainKeyboardHelpContent.js";
import { TrainScreenView } from "./view/TrainScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TrainScreenOptions = ScreenOptions & { tandem: Tandem };

export class TrainScreen extends Screen<TrainModel, TrainScreenView> {
  public constructor(options: TrainScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TrainModel(),
      // View factory — receives the model instance
      (model) =>
        new TrainScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TrainScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TrainKeyboardHelpContent(),
          homeScreenIcon: createTrainIcon(),
          navigationBarIcon: createTrainIcon(),
        },
        options,
      ),
    );
  }
}

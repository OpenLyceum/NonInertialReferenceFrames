/**
 * TargetScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTargetIcon() in src/common/NonInertialReferenceFramesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTargetIcon } from "../common/NonInertialReferenceFramesScreenIcons.js";
import NonInertialReferenceFramesColors from "../NonInertialReferenceFramesColors.js";
import { TargetModel } from "./model/TargetModel.js";
import { TargetKeyboardHelpContent } from "./view/TargetKeyboardHelpContent.js";
import { TargetScreenView } from "./view/TargetScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TargetScreenOptions = ScreenOptions & { tandem: Tandem };

export class TargetScreen extends Screen<TargetModel, TargetScreenView> {
  public constructor(options: TargetScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TargetModel(),
      // View factory — receives the model instance
      (model) =>
        new TargetScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TargetScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TargetKeyboardHelpContent(),
          homeScreenIcon: createTargetIcon(),
          navigationBarIcon: createTargetIcon(),
        },
        options,
      ),
    );
  }
}

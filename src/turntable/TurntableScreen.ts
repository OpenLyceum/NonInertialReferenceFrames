/**
 * TurntableScreen.ts
 *
 * The top-level Screen component. It wires together the model and view
 * factories and passes screen-level options (name, background color, tandem)
 * to the parent Screen class.
 *
 * Registered in the screens array in src/main.ts. Its home-screen and navigation-bar
 * icons come from createTurntableIcon() in src/common/NonInertialReferenceFramesScreenIcons.ts
 * (see doc/multi-screen.md).
 */
import { type EmptySelfOptions, optionize } from "scenerystack/phet-core";
import type { ScreenOptions } from "scenerystack/sim";
import { Screen } from "scenerystack/sim";
import type { Tandem } from "scenerystack/tandem";
import { createTurntableIcon } from "../common/NonInertialReferenceFramesScreenIcons.js";
import NonInertialReferenceFramesColors from "../NonInertialReferenceFramesColors.js";
import { TurntableModel } from "./model/TurntableModel.js";
import { TurntableKeyboardHelpContent } from "./view/TurntableKeyboardHelpContent.js";
import { TurntableScreenView } from "./view/TurntableScreenView.js";

// Require tandem to be explicit — accidental omission would break PhET-iO.
type TurntableScreenOptions = ScreenOptions & { tandem: Tandem };

export class TurntableScreen extends Screen<TurntableModel, TurntableScreenView> {
  public constructor(options: TurntableScreenOptions) {
    super(
      // Model factory — called once when the screen is first shown
      () => new TurntableModel(),
      // View factory — receives the model instance
      (model) =>
        new TurntableScreenView(model, {
          tandem: options.tandem.createTandem("view"),
        }),
      optionize<TurntableScreenOptions, EmptySelfOptions, ScreenOptions>()(
        {
          backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
          createKeyboardHelpNode: () => new TurntableKeyboardHelpContent(),
          homeScreenIcon: createTurntableIcon(),
          navigationBarIcon: createTurntableIcon(),
        },
        options,
      ),
    );
  }
}

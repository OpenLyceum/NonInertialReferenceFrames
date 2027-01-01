/**
 * By-hand headless soak: npm run test:soak:headless (never in CI).
 *
 * List the screens exactly as main.ts builds them. The harness in
 * tests/helpers/headlessSoak.ts (template-owned) presses every control, sets every slider,
 * steps, switches screens, flips the color profile and locale, presses Reset All, and
 * fails when listener counts, node counts or retained heap rise after every round.
 *
 * Add `actions` for what only this sim can do (record/clear, add/remove objects) and
 * `exclude` for controls that must not be pressed headless.
 */

import { StringProperty } from "scenerystack/axon";
import { Tandem } from "scenerystack/tandem";
import NonInertialReferenceFramesColors from "../../src/NonInertialReferenceFramesColors.js";
import { TargetScreen } from "../../src/target/TargetScreen.js";
import { TrainScreen } from "../../src/train/TrainScreen.js";
import { TurntableScreen } from "../../src/turntable/TurntableScreen.js";
import { describeHeadlessSoak } from "../helpers/headlessSoak.js";

describeHeadlessSoak({
  screens: () => [
    new TrainScreen({ name: new StringProperty("Train"), tandem: Tandem.OPT_OUT }),
    new TurntableScreen({ name: new StringProperty("Turntable"), tandem: Tandem.OPT_OUT }),
    new TargetScreen({ name: new StringProperty("Target"), tandem: Tandem.OPT_OUT }),
  ],
  tracked: () => ({ NonInertialReferenceFramesColors }),
});

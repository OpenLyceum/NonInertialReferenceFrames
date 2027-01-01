/**
 * main.ts
 *
 * Entry point for the simulation. Initializes SceneryStack, creates the
 * screens, and starts the main event loop.
 *
 * !! CRITICAL IMPORT ORDER !!
 * brand.js MUST be the first import. Each module imports the next, so the import nesting is
 *
 *   main → brand → splash → assert → init
 *
 * and therefore the actual EXECUTION order (deepest import runs first) is the reverse:
 *
 *   init → assert → splash → brand → main
 *
 * SceneryStack requires this exact load order. Never reorder these imports.
 */

// brand.js MUST be first; importing it runs the whole chain (init→assert→splash→brand) before main.
import "./brand.js";

import { onReadyToLaunch, PreferencesModel, Sim } from "scenerystack/sim";
import { Tandem } from "scenerystack/tandem";
import { StringManager } from "./i18n/StringManager.js";
import NonInertialReferenceFramesColors from "./NonInertialReferenceFramesColors.js";
import { NonInertialReferenceFramesPreferencesModel } from "./preferences/NonInertialReferenceFramesPreferencesModel.js";
import { NonInertialReferenceFramesPreferencesNode } from "./preferences/NonInertialReferenceFramesPreferencesNode.js";
import { TargetScreen } from "./target/TargetScreen.js";
import { TrainScreen } from "./train/TrainScreen.js";
import { TurntableScreen } from "./turntable/TurntableScreen.js";

onReadyToLaunch(() => {
  const stringManager = StringManager.getInstance();

  // Simulation-specific preferences; initial values come from nonInertialReferenceFramesQueryParameters.
  const simPreferences = new NonInertialReferenceFramesPreferencesModel(Tandem.ROOT.createTandem("preferences"));

  const screens = [
    new TrainScreen({
      name: stringManager.getScreenNames().trainStringProperty,
      tandem: Tandem.ROOT.createTandem("trainScreen"),
      backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
    }),
    new TurntableScreen({
      name: stringManager.getScreenNames().turntableStringProperty,
      tandem: Tandem.ROOT.createTandem("turntableScreen"),
      backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
    }),
    new TargetScreen({
      name: stringManager.getScreenNames().targetStringProperty,
      tandem: Tandem.ROOT.createTandem("targetScreen"),
      backgroundColorProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
    }),
  ];

  const sim = new Sim(stringManager.getTitleStringProperty(), screens, {
    preferencesModel: new PreferencesModel({
      visualOptions: {
        // Adds a "Projector Mode" toggle in Preferences → Visual
        supportsProjectorMode: true,
        // Adds the Preferences → Visual toggle for mouse/touch hover highlights.
        // Keyboard focus highlights are always on. See Baton ACCESSIBILITY.md → Feature flags.
        supportsInteractiveHighlights: true,
      },
      simulationOptions: {
        customPreferences: [
          {
            createContent: (tandem: Tandem) => new NonInertialReferenceFramesPreferencesNode(simPreferences, tandem),
          },
        ],
      },
      localizationOptions: {
        // Adds a language picker in Preferences → Language
        supportsDynamicLocale: true,
      },
    }),

    // Optional: fill in credits shown in Help → About
    credits: {
      leadDesign: "",
      softwareDevelopment: "",
      team: "",
      qualityAssurance: "",
    },
  });

  sim.start();
});

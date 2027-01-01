/**
 * NonInertialReferenceFramesColors.ts
 *
 * Defines all dynamic colors for the simulation using ProfileColorProperty.
 *
 * Each color has two profiles:
 *   - "default"   — used in standard (dark) mode
 *   - "projector" — used when the user enables Projector Mode in Preferences
 *
 * SceneryStack switches profiles automatically; no manual toggling is needed.
 *
 * ── Usage ─────────────────────────────────────────────────────────────────────
 * Import NonInertialReferenceFramesColors and pass properties directly to Node's fillProperty or
 * strokeProperty options:
 *
 *   import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
 *
 *   new Rectangle( 0, 0, 100, 50, {
 *     fillProperty: NonInertialReferenceFramesColors.backgroundColorProperty,
 *   });
 *
 * ── How to add a color ────────────────────────────────────────────────────────
 * Add a new ProfileColorProperty entry to the NonInertialReferenceFramesColors object below.
 * Always provide both "default" and "projector" values.
 */
import { ProfileColorProperty } from "scenerystack/scenery";
import NonInertialReferenceFramesNamespace from "./NonInertialReferenceFramesNamespace.js";

const NonInertialReferenceFramesColors = {
  /**
   * Background color for the simulation screen.
   * Deep navy in default mode; white in projector mode.
   */
  backgroundColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "background", {
    default: "#1a1a2e",
    projector: "#ffffff",
  }),

  /**
   * Primary accent color for highlights, selected items, and key UI elements.
   * Sky blue in default mode; dark navy in projector mode.
   */
  accentColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "accent", {
    default: "#4fc3f7",
    projector: "#1a1a2e",
  }),

  /**
   * Background fill for control panels and dialogs.
   * Deep blue in default mode; light gray in projector mode.
   */
  panelBackgroundColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "panelBackground", {
    default: "#16213e",
    projector: "#f5f5f5",
  }),

  /**
   * Border/stroke color for control panels and dialogs.
   * Teal-navy in default mode; medium gray in projector mode.
   */
  panelBorderColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "panelBorder", {
    default: "#0f3460",
    projector: "#999999",
  }),

  /**
   * Text color for labels, readouts, and general UI text.
   * Near-white in default mode; near-black in projector mode.
   */
  textColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "text", {
    default: "#e0e0e0",
    projector: "#1a1a1a",
  }),

  // ── Play area ─────────────────────────────────────────────────────────────────

  /** Background of a view or graph. */
  windowBackgroundColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "windowBackground", {
    default: "#0d1526",
    projector: "#fafafa",
  }),

  /** Grid lines of a graph. */
  graphGridColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "graphGrid", {
    default: "#2c3a57",
    projector: "#dddddd",
  }),

  /** Frame and axis lines of a view or graph. */
  graphAxisColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "graphAxis", {
    default: "#8a97b1",
    projector: "#555555",
  }),

  /** Outline of the ball, puck and receiver, to set them off from their background. */
  markerOutlineColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "markerOutline", {
    default: "#10101c",
    projector: "#ffffff",
  }),

  /** Anything seen from the ground or the platform. */
  groundFrameColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "groundFrame", {
    default: "#4dd0e1",
    projector: "#00707c",
  }),

  /** Anything seen from the train or the turntable. */
  movingFrameColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "movingFrame", {
    default: "#ffb74d",
    projector: "#a84300",
  }),

  /** The ball or puck. */
  moverColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "mover", {
    default: "#ffffff",
    projector: "#1a1a1a",
  }),

  /** Walls, floor and wheels of the train. */
  carriageColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "carriage", {
    default: "#90a4ae",
    projector: "#546e7a",
  }),

  /** Inside of the train. */
  carriageInteriorColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "carriageInterior", {
    default: "#1d2b45",
    projector: "#eceff1",
  }),

  /** Platform, posts and ground marks. */
  sceneryColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "scenery", {
    default: "#5f7a61",
    projector: "#7a9a7c",
  }),

  /** Surface of the turntable. */
  diskColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "disk", {
    default: "#1f2f4d",
    projector: "#e3e8ef",
  }),

  /** Stripes that show how the turntable turns. */
  diskStripeColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "diskStripe", {
    default: "#2b4068",
    projector: "#cfd8e3",
  }),

  /** Force of gravity. */
  gravityColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "gravity", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Inertial force in the train. */
  inertialForceColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "inertialForce", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** Centrifugal force. */
  centrifugalColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "centrifugal", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** Coriolis force. */
  coriolisColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "coriolis", {
    default: "#ce93d8",
    projector: "#6a1b9a",
  }),

  /** Predicted path of the puck. */
  predictionColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "prediction", {
    default: "#f48fb1",
    projector: "#ad1457",
  }),

  /** The person who throws the puck. */
  throwerColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "thrower", {
    default: "#90a4ae",
    projector: "#546e7a",
  }),

  /** The person who should catch the puck. */
  receiverColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "receiver", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for a correct answer. */
  successColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "success", {
    default: "#aed581",
    projector: "#33691e",
  }),

  /** Status text for an answer to reconsider. */
  warningColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "warning", {
    default: "#ffb74d",
    projector: "#bf360c",
  }),

  // ── Light control surfaces ───────────────────────────────────────────────────
  // White chrome (combo boxes, flat push buttons, editable input fields) stays light
  // in both profiles; its text stays dark. Same values in default and projector mode,
  // but defined here so every color lives in one themeable place.

  /** Fill of light control surfaces: combo-box button/list, editable input fields. */
  controlSurfaceColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "controlSurface", {
    default: "#ffffff",
    projector: "#ffffff",
  }),

  /** Fill of a disabled control surface (grayed-out editable input field). */
  controlSurfaceDisabledColorProperty: new ProfileColorProperty(
    NonInertialReferenceFramesNamespace,
    "controlSurfaceDisabled",
    {
      default: "#cccccc",
      projector: "#cccccc",
    },
  ),

  /** Text on light control surfaces: combo items, flat-button labels, field values, preferences. */
  controlSurfaceTextColorProperty: new ProfileColorProperty(NonInertialReferenceFramesNamespace, "controlSurfaceText", {
    default: "#1a1a1a",
    projector: "#1a1a1a",
  }),
};

export default NonInertialReferenceFramesColors;

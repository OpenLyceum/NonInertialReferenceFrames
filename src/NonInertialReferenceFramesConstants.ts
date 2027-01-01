/**
 * NonInertialReferenceFramesConstants.ts
 *
 * Every named numeric constant shared across the simulation. Layout values are
 * in screen pixels; model values carry their units in the comments.
 *
 * Model axes: x to the right (forward, for the train) and y up, so positive
 * rotation is counterclockwise.
 */

import { Bounds2, Range, Vector2 } from "scenerystack/dot";
import { PhetFont } from "scenerystack/scenery-phet";
import NonInertialReferenceFramesNamespace from "./NonInertialReferenceFramesNamespace.js";

// ── Layout / chrome (screen pixels) ───────────────────────────────────────────

/** Margin between the screen edge and edge-anchored controls (e.g. Reset All). */
export const SCREEN_VIEW_MARGIN = 20;

/** Corner radius shared by control panels and dialogs. */
export const PANEL_CORNER_RADIUS = 6;

/** Width of the control panel on the right of every screen. */
export const CONTROL_PANEL_WIDTH = 236;

/** Width left of the control panel. */
export const PLAY_AREA_WIDTH = 728;

/** Height of a line of title text above a view or graph. */
export const TITLE_HEIGHT = 22;

/** Vertical spacing between rows of a control panel. */
export const CONTROL_SPACING = 7;

export const FONTS = {
  TITLE: new PhetFont({ size: 14, weight: "bold" }),
  LABEL: new PhetFont(13),
  SMALL: new PhetFont(11),
} as const;

// ── Time ─────────────────────────────────────────────────────────────────────

/** Simulated seconds per real second in slow motion. */
export const SLOW_MOTION_FACTOR = 0.25;

/** Time covered by one press of a step button (s). */
export const STEP_BUTTON_TIME = 0.05;

// ── Train ────────────────────────────────────────────────────────────────────

/** Gravitational acceleration (m/s²). */
export const GRAVITY = 9.81;

/** Height the ball falls (m). */
export const DROP_HEIGHT = 2.2;

/** Inside of the carriage (m). The ball is released halfway along. */
export const CARRIAGE_LENGTH = 5;
export const CARRIAGE_HEIGHT = 2.6;

/** Acceleration of the train, positive forward (m/s²). */
export const TRAIN_ACCELERATION_RANGE = new Range(-4, 4);
export const TRAIN_ACCELERATION_DEFAULT = 3;

/** Speed of the train at the moment of release (m/s). */
export const TRAIN_SPEED_RANGE = new Range(0, 8);
export const TRAIN_SPEED_DEFAULT = 4;

// ── Turntable ────────────────────────────────────────────────────────────────

/** Radius of the turntable (m). */
export const DISK_RADIUS = 2;

/**
 * Rotation rate, positive counterclockwise (revolutions per minute). If it were much
 * faster, a slow puck launched from the edge would be carried off almost at once.
 */
export const ROTATION_RANGE = new Range(-12, 12);
export const ROTATION_DEFAULT = 10;
export const ROTATION_STEP = 2;

/** Launch speed of the puck, measured on the turntable (m/s). */
export const PUCK_SPEED_RANGE = new Range(1, 3);
export const PUCK_SPEED_DEFAULT = 1.5;
export const PUCK_SPEED_STEP = 0.5;

// ── Target ───────────────────────────────────────────────────────────────────

/** Where the thrower stands on the turntable (m). */
export const THROWER_POSITION = new Vector2(-1.6, 0);

/** Where the receiver can stand on the turntable (m). */
export const RECEIVER_BOUNDS = new Bounds2(0.2, -1.2, 1.4, 1.2);
export const RECEIVER_DEFAULT = new Vector2(1.2, 0.4);

/** Arrow-key step of the receiver, and the grid it stays on (m). */
export const DRAG_KEYBOARD_STEP = 0.1;
export const DRAG_GRID = 0.05;

/** The receiver catches a puck that comes this close (m). */
export const CATCH_RADIUS = 0.15;

/** Aim, counterclockwise from the direction of the receiver (degrees). */
export const AIM_RANGE = new Range(-60, 60);

/**
 * Rotation rate on this screen, positive counterclockwise (revolutions per minute).
 * Any faster, and no throw within the aim and speed ranges reaches some places.
 */
export const TARGET_ROTATION_RANGE = new Range(-10, 10);
export const TARGET_ROTATION_DEFAULT = 6;
export const TARGET_ROTATION_STEP = 1;

/** Speed of a throw, measured on the turntable (m/s). */
export const THROW_SPEED_RANGE = new Range(1.5, 4);
export const THROW_SPEED_DEFAULT = 2.5;
export const THROW_SPEED_STEP = 0.1;

/** A throw that is still on the turntable is over after this long (s). */
export const MAX_THROW_TIME = 5;

NonInertialReferenceFramesNamespace.register("NonInertialReferenceFramesConstants", {
  SCREEN_VIEW_MARGIN,
  PANEL_CORNER_RADIUS,
  CONTROL_PANEL_WIDTH,
});

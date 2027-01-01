/**
 * DragPointNode.ts
 *
 * Something the student moves in two dimensions, by pointer or
 * arrow keys, on a grid.
 */

import { Property, type TReadOnlyProperty } from "scenerystack/axon";
import { type Bounds2, roundSymmetric, toFixedNumber, Vector2, type Vector2Property } from "scenerystack/dot";
import { Shape } from "scenerystack/kite";
import type { ModelViewTransform2 } from "scenerystack/phetcommon";
import { InteractiveHighlighting, Node, RichDragListener } from "scenerystack/scenery";
import { DRAG_GRID, DRAG_KEYBOARD_STEP } from "../../NonInertialReferenceFramesConstants.js";

const GRAB_RADIUS = 22;
const FOCUS_RADIUS = 16;

function snap(value: number): number {
  return toFixedNumber(DRAG_GRID * roundSymmetric(value / DRAG_GRID), 2);
}

export type DragPointOptions = {
  /** Position in model coordinates (m). */
  positionProperty: Vector2Property;
  bounds: Bounds2;
  transform: ModelViewTransform2;
  /** What to draw, centered on the origin. */
  marker: Node;
  accessibleName: TReadOnlyProperty<string>;
  helpText: TReadOnlyProperty<string>;
  /** What to say after a completed move. */
  createMovedResponse: () => string;
};

/** Lives as long as its screen, so it has no dispose. */
export class DragPointNode extends InteractiveHighlighting(Node) {
  public constructor(options: DragPointOptions) {
    super({
      children: [options.marker],
      cursor: "move",
      tagName: "div",
      ariaRole: "application",
      focusable: true,
      focusHighlight: Shape.circle(0, 0, FOCUS_RADIUS),
      accessibleName: options.accessibleName,
      accessibleHelpText: options.helpText,
    });
    this.touchArea = Shape.circle(0, 0, GRAB_RADIUS);
    this.addInputListener(
      new RichDragListener({
        positionProperty: options.positionProperty,
        transform: options.transform,
        dragBoundsProperty: new Property(options.bounds),
        mapPosition: (point) => {
          const inside = options.bounds.closestPointTo(point);
          return new Vector2(snap(inside.x), snap(inside.y));
        },
        end: (_event, listener) => {
          if (!listener.interrupted) {
            this.addAccessibleContextResponse(options.createMovedResponse());
          }
        },
        keyboardDragListenerOptions: {
          dragDelta: options.transform.modelToViewDeltaX(DRAG_KEYBOARD_STEP),
          shiftDragDelta: options.transform.modelToViewDeltaX(DRAG_GRID),
        },
      }),
    );
    options.positionProperty.link((position) => {
      this.translation = options.transform.modelToViewPosition(position);
    });
  }
}

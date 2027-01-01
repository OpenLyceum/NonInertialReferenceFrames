/**
 * WindowNode.ts
 *
 * A titled, framed view of the motion from one frame of reference. The title and
 * frame take the color of that frame.
 */

import type { TReadOnlyProperty } from "scenerystack/axon";
import { Shape } from "scenerystack/kite";
import { type Color, Node, Rectangle } from "scenerystack/scenery";
import NonInertialReferenceFramesColors from "../../NonInertialReferenceFramesColors.js";
import { FONTS, TITLE_HEIGHT } from "../../NonInertialReferenceFramesConstants.js";
import { createText } from "./createText.js";

export type WindowSpec = {
  readonly title: TReadOnlyProperty<string>;
  readonly color: TReadOnlyProperty<Color>;
  readonly width: number;
  readonly height: number;
  /** Place of the contents' origin in the window. */
  readonly originX: number;
  readonly originY: number;
  /** Clipped to the frame, back to front. */
  readonly contents: Node[];
  /** Drawn over the frame and not clipped, at the same origin: things to drag, and arrows. */
  readonly overlay?: Node[];
  /** Explains arrows; placed in the lower left corner. */
  readonly legend?: Node;
};

const LEGEND_MARGIN = 4;

export class WindowNode extends Node {
  public constructor(spec: WindowSpec) {
    const { width, height } = spec;
    const at = { x: spec.originX, y: spec.originY };
    const view = new Node({
      y: TITLE_HEIGHT,
      children: [
        new Rectangle(0, 0, width, height, { fill: NonInertialReferenceFramesColors.windowBackgroundColorProperty }),
        new Node({
          clipArea: Shape.rect(0, 0, width, height),
          children: [new Node({ ...at, children: spec.contents })],
        }),
        new Rectangle(0, 0, width, height, { stroke: spec.color, lineWidth: 1.5, pickable: false }),
        new Node({ ...at, children: spec.overlay ?? [] }),
      ],
    });
    super({
      children: [createText(spec.title, width, { font: FONTS.TITLE, fill: spec.color, left: 0, top: 0 }), view],
    });
    const { legend } = spec;
    if (legend) {
      view.addChild(legend);
      legend.localBoundsProperty.link(() => {
        legend.left = LEGEND_MARGIN;
        legend.bottom = height - LEGEND_MARGIN;
      });
    }
  }
}
